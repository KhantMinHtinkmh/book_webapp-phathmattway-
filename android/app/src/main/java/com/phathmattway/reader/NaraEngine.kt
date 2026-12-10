package com.phathmattway.reader

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import android.content.Context
import android.content.res.AssetFileDescriptor
import org.json.JSONObject
import java.io.FileInputStream
import java.nio.ByteBuffer
import java.nio.FloatBuffer
import java.nio.LongBuffer
import java.nio.channels.FileChannel
import kotlin.math.abs

class NaraEngine(context: Context) : AutoCloseable {
    private val env = OrtEnvironment.getEnvironment()
    private val opts = OrtSession.SessionOptions().apply {
        setIntraOpNumThreads(2)
        setInterOpNumThreads(1)
    }
    // Keep mapped APK pages alive; ONNX reads them directly (no copy onto the phone).
    private val encoderMap: ByteBuffer
    private val decoderMap: ByteBuffer
    private val encoder: OrtSession
    private val decoder: OrtSession
    private val vocab: Map<String, Long>
    private val centers: DoubleArray
    private val styles: Array<FloatArray>

    init {
        val mappedEnc = mapAsset(context, "nara/shoon/encoder.onnx")
        val mappedDec = mapAsset(context, "nara/shoon/decoder.onnx")
        encoderMap = mappedEnc
        decoderMap = mappedDec
        encoder = env.createSession(mappedEnc, opts)
        decoder = env.createSession(mappedDec, opts)
        val raw = context.assets.open("nara/shoon/voice.json").bufferedReader().use { it.readText() }
        val json = JSONObject(raw)
        val vocabObj = json.getJSONObject("vocab")
        vocab = vocabObj.keys().asSequence().associateWith { vocabObj.getLong(it) }
        val centerArr = json.getJSONArray("centers")
        centers = DoubleArray(centerArr.length()) { centerArr.getDouble(it) }
        val styleArr = json.getJSONArray("styles")
        styles = Array(styleArr.length()) { i ->
            val row = styleArr.getJSONArray(i)
            FloatArray(row.length()) { row.getDouble(it).toFloat() }
        }
    }

    fun tokensFromPhonemes(chars: String): LongArray {
        val ids = ArrayList<Long>()
        for (ch in chars) {
            val key = ch.toString()
            val id = vocab[key] ?: continue
            ids.add(id)
        }
        return ids.toLongArray()
    }

    fun synthesize(tokenIds: LongArray): FloatArray {
        if (tokenIds.isEmpty()) error("no phonemes")
        if (tokenIds.size > 508) error("passage too long")
        val padded = LongArray(tokenIds.size + 2)
        padded[0] = 0
        tokenIds.copyInto(padded, 1)
        val nTok = padded.size
        val index = centers.indices.minBy { abs(centers[it] - tokenIds.size) }
        val style = styles[index]
        val tokensBuf = LongBuffer.allocate(nTok).apply {
            put(padded)
            rewind()
        }
        val styleBuf = FloatBuffer.allocate(256).apply {
            put(style)
            rewind()
        }
        OnnxTensor.createTensor(env, tokensBuf, longArrayOf(1, nTok.toLong())).use { tokenTensor ->
            OnnxTensor.createTensor(env, styleBuf, longArrayOf(1, 256)).use { styleTensor ->
                encoder.run(mapOf("tokens" to tokenTensor, "style" to styleTensor)).use { result ->
                    val durations = (result["durations"].get() as OnnxTensor).longBuffer.let { buf ->
                        val arr = LongArray(buf.remaining())
                        buf.get(arr)
                        arr
                    }
                    val prosodyT = result["prosody"].get() as OnnxTensor
                    val textT = result["text"].get() as OnnxTensor
                    val prosody = floatArrayFrom(prosodyT)
                    val encoded = floatArrayFrom(textT)
                    val pShape = prosodyT.info.shape
                    val tShape = textT.info.shape
                    if (durations.min() < 1L || durations.sum() !in 1..20000) {
                        error("invalid duration")
                    }
                    val expP = repeatLast(prosody, pShape[1].toInt(), pShape[2].toInt(), durations)
                    val expT = repeatLast(encoded, tShape[1].toInt(), tShape[2].toInt(), durations)
                    val frames = durations.sum().toInt()
                    OnnxTensor.createTensor(env, FloatBuffer.wrap(expP), longArrayOf(1, pShape[1], frames.toLong())).use { pIn ->
                        OnnxTensor.createTensor(env, FloatBuffer.wrap(expT), longArrayOf(1, tShape[1], frames.toLong())).use { tIn ->
                            val styleBuf2 = FloatBuffer.allocate(256).apply {
                                put(style)
                                rewind()
                            }
                            OnnxTensor.createTensor(env, styleBuf2, longArrayOf(1, 256)).use { sIn ->
                                decoder.run(mapOf("prosody" to pIn, "text" to tIn, "style" to sIn)).use { audioResult ->
                                    val audioT = audioResult[0] as OnnxTensor
                                    val samples = floatArrayFrom(audioT)
                                    if (samples.size < 2400 || samples.any { !it.isFinite() }) {
                                        error("invalid audio")
                                    }
                                    return samples
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    private fun floatArrayFrom(tensor: OnnxTensor): FloatArray {
        val buf = tensor.floatBuffer
        val arr = FloatArray(buf.remaining())
        buf.get(arr)
        return arr
    }

    private fun repeatLast(src: FloatArray, channels: Int, times: Int, counts: LongArray): FloatArray {
        val newT = counts.sum().toInt()
        val dest = FloatArray(channels * newT)
        var outT = 0
        for (t in 0 until times) {
            val n = counts[t].toInt()
            repeat(n) {
                for (c in 0 until channels) {
                    dest[c * newT + outT] = src[c * times + t]
                }
                outT++
            }
        }
        return dest
    }

    override fun close() {
        encoder.close()
        decoder.close()
        opts.close()
    }

    companion object {
        private fun mapAsset(context: Context, path: String): ByteBuffer {
            context.assets.openFd(path).use { afd ->
                FileInputStream(afd.fileDescriptor).use { input ->
                    return input.channel.map(FileChannel.MapMode.READ_ONLY, afd.startOffset, afd.declaredLength)
                }
            }
        }
    }
}
