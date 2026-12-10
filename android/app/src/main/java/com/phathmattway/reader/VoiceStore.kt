package com.phathmattway.reader

import android.content.Context
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

object VoiceStore {
    private const val BASE = "https://huggingface.co/amkyawdev/nara-mini-v1-voices/resolve/main/onnx/shoon/"

    fun ensureShoon(context: Context): File {
        val dest = File(context.filesDir, "nara/shoon")
        val ready = File(dest, ".ready")
        val decoder = File(dest, "decoder.onnx")
        if (ready.exists() && decoder.length() > 1_000_000L) return dest
        dest.mkdirs()
        val names = listOf("encoder.onnx", "decoder.onnx", "voice.json")
        val bundled = names.all { name ->
            try {
                context.assets.open("nara/shoon/$name").use { true }
            } catch (_: Exception) {
                false
            }
        }
        names.forEach { name ->
            val out = File(dest, name)
            if (bundled) {
                context.assets.open("nara/shoon/$name").use { input ->
                    FileOutputStream(out).use { input.copyTo(it) }
                }
            } else {
                download(BASE + name, out)
            }
        }
        ready.writeText("ok")
        return dest
    }

    private fun download(url: String, dest: File) {
        val conn = URL(url).openConnection() as HttpURLConnection
        conn.instanceFollowRedirects = true
        conn.connectTimeout = 60000
        conn.readTimeout = 120000
        conn.connect()
        if (conn.responseCode !in 200..299) {
            error("download failed ${conn.responseCode} for $url")
        }
        conn.inputStream.use { input ->
            FileOutputStream(dest).use { input.copyTo(it) }
        }
        conn.disconnect()
    }
}
