package com.phathmattway.reader

import android.annotation.SuppressLint
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.chaquo.python.Python
import java.util.concurrent.Executors
class MainActivity : AppCompatActivity() {
    private val worker = Executors.newSingleThreadExecutor()
    private var engine: NaraEngine? = null
    private var track: AudioTrack? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        val web = findViewById<WebView>(R.id.web)
        val status = findViewById<TextView>(R.id.status)
        val box = findViewById<LinearLayout>(R.id.statusBox)
        val test = findViewById<Button>(R.id.testVoice)

        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.webChromeClient = WebChromeClient()
        web.addJavascriptInterface(JsBridge(), "PhatHmat")
        web.webViewClient = object : WebViewClient() {
            override fun onPageFinished(view: WebView, url: String) {
                view.evaluateJavascript(INJECT, null)
            }
        }
        web.loadUrl("https://www.phathmattway.com")

        test.setOnClickListener {
            speak("မင်္ဂလာပါ။ ဒါက Nara Mini အသံ စမ်းသပ်မှု ဖြစ်ပါတယ်။")
        }
        test.setOnLongClickListener {
            AlertDialog.Builder(this)
                .setTitle("Nara Mini v1")
                .setMessage(
                    "Uses Nara Mini v1 by Nara contributors, a Kokoro-based Burmese and English speech model.\n" +
                        "https://naraaudio.app — https://huggingface.co/YeeNyunn/nara-mini-v1\n" +
                        "Licensed under Apache 2.0. Voice in this build: Shoon."
                )
                .setPositiveButton(android.R.string.ok, null)
                .show()
            true
        }

        worker.execute {
            try {
                runOnUiThread { status.text = "Copying Nara Mini Shoon voice onto the phone…" }
                val dir = VoiceStore.ensureShoon(this)
                runOnUiThread { status.text = "Loading Nara Mini…" }
                engine = NaraEngine(dir)
                runOnUiThread {
                    status.text = "Nara Mini (Shoon) is ready. Open a summary, then tap နားထောင်မည်."
                    findViewById<ProgressBar>(R.id.progress).visibility = ProgressBar.GONE
                    box.postDelayed({ box.visibility = LinearLayout.GONE }, 4000)
                }
            } catch (error: Exception) {
                runOnUiThread {
                    status.text = "Could not load Nara: ${error.message}"
                    findViewById<ProgressBar>(R.id.progress).isIndeterminate = false
                }
            }
        }
    }

    inner class JsBridge {
        @JavascriptInterface
        fun listen(text: String) {
            speak(text)
        }
    }

    private fun speak(text: String) {
        val tts = engine
        if (tts == null) {
            Toast.makeText(this, "Nara is still loading", Toast.LENGTH_SHORT).show()
            return
        }
        worker.execute {
            try {
                runOnUiThread { Toast.makeText(this, "Nara is speaking…", Toast.LENGTH_SHORT).show() }
                val py = Python.getInstance().getModule("nara_bridge")
                val pieces = py.callAttr("phoneme_pieces", text)
                val n = pieces.asList().size
                stopTrack()
                val attrs = AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
                val format = AudioFormat.Builder()
                    .setSampleRate(24000)
                    .setEncoding(AudioFormat.ENCODING_PCM_FLOAT)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                    .build()
                val buf = AudioTrack.getMinBufferSize(24000, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_FLOAT)
                val audio = AudioTrack.Builder()
                    .setAudioAttributes(attrs)
                    .setAudioFormat(format)
                    .setBufferSizeInBytes(buf * 4)
                    .setTransferMode(AudioTrack.MODE_STREAM)
                    .build()
                track = audio
                audio.play()
                for (i in 0 until n) {
                    val chars = pieces.asList()[i].toString()
                    val ids = tts.tokensFromPhonemes(chars)
                    if (ids.isEmpty()) continue
                    val samples = tts.synthesize(ids)
                    audio.write(samples, 0, samples.size, AudioTrack.WRITE_BLOCKING)
                    if (i < n - 1) {
                        val gap = FloatArray(4800)
                        audio.write(gap, 0, gap.size, AudioTrack.WRITE_BLOCKING)
                    }
                }
            } catch (error: Exception) {
                runOnUiThread {
                    Toast.makeText(this, "Nara error: ${error.message}", Toast.LENGTH_LONG).show()
                }
            }
        }
    }

    private fun stopTrack() {
        try {
            track?.pause()
            track?.release()
        } catch (_: Exception) {
        }
        track = null
    }

    override fun onDestroy() {
        super.onDestroy()
        stopTrack()
        engine?.close()
        worker.shutdownNow()
    }

    companion object {
        private const val INJECT = """
        (function(){
          if (document.getElementById('phm-nara-listen')) return;
          var b=document.createElement('button');
          b.id='phm-nara-listen';
          b.textContent='နားထောင်မည် · Nara';
          b.style.cssText='position:fixed;right:16px;bottom:96px;z-index:99999;padding:12px 16px;border-radius:999px;background:#e11d2e;color:#fff;border:0;font-weight:700;font-size:14px;';
          b.onclick=function(){
            var el=document.querySelector('.summary-lock') || document.querySelector('article');
            var t=el?el.innerText.trim():'';
            if(!t || t.length<8){ alert('Open a book summary first, then tap Listen.'); return; }
            PhatHmat.listen(t);
          };
          document.body.appendChild(b);
        })();
        """
    }
}
