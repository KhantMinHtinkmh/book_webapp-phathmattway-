"use client"

import { useState } from "react"
import { sendLoginOtp, sendSignupOtp, verifyEmailOtp } from "@/lib/auth"
import { t } from "@/lib/i18n"

export function OtpForm({ lang, mode, email, displayName = "", onVerified }) {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await verifyEmailOtp(email, code)
      onVerified()
    } catch (next) {
      setError(next.message || t(lang, "otpError"))
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    setBusy(true)
    setError("")
    setResent(false)
    try {
      if (mode === "signup") await sendSignupOtp({ email, displayName })
      else await sendLoginOtp(email)
      setResent(true)
    } catch (next) {
      setError(next.message || t(lang, "otpError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <p className="muted">{t(lang, "otpSent")}</p>
      <label>
        {t(lang, "otpCode")}
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={8}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 8))}
          required
        />
      </label>
      {error ? <p className="voice-note">{error}</p> : null}
      {resent ? <p className="muted">{t(lang, "otpResent")}</p> : null}
      <button type="submit" className="listen" disabled={busy || code.length < 6}>
        {busy ? t(lang, "pleaseWait") : t(lang, "otpConfirm")}
      </button>
      <button type="button" className="choice" onClick={resend} disabled={busy}>
        {t(lang, "otpResend")}
      </button>
    </form>
  )
}
