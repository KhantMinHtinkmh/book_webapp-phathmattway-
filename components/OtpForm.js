"use client"

import { useEffect, useRef, useState } from "react"
import { sendLoginOtp, sendSignupOtp, verifyEmailOtp } from "@/lib/auth"
import { t } from "@/lib/i18n"

const LENGTH = 6
const RESEND_SECONDS = 60

export function OtpForm({ lang, mode, email, displayName = "", next, sentAt, onVerified }) {
  const [digits, setDigits] = useState(Array(LENGTH).fill(""))
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [wait, setWait] = useState(RESEND_SECONDS)
  const [origin, setOrigin] = useState(sentAt || Date.now())
  const inputs = useRef([])

  useEffect(() => {
    setOrigin(sentAt || Date.now())
  }, [sentAt])

  useEffect(() => {
    const tick = () => {
      const elapsed = Math.floor((Date.now() - origin) / 1000)
      setWait(Math.max(0, RESEND_SECONDS - elapsed))
    }
    tick()
    const id = setInterval(tick, 500)
    return () => clearInterval(id)
  }, [origin])

  const code = digits.join("")

  function writeAt(index, value) {
    const nextDigits = [...digits]
    const chars = value.replace(/\D/g, "")
    if (!chars) {
      nextDigits[index] = ""
      setDigits(nextDigits)
      return
    }
    if (chars.length > 1) {
      chars.slice(0, LENGTH).split("").forEach((char, offset) => {
        nextDigits[offset] = char
      })
      setDigits(nextDigits)
      inputs.current[Math.min(chars.length, LENGTH) - 1]?.focus()
      if (chars.length >= LENGTH) submitCode(chars.slice(0, LENGTH))
      return
    }
    nextDigits[index] = chars
    setDigits(nextDigits)
    if (index < LENGTH - 1) inputs.current[index + 1]?.focus()
    const filled = nextDigits.join("")
    if (filled.length === LENGTH) submitCode(filled)
  }

  async function submitCode(token) {
    if (busy || token.length < LENGTH) return
    setBusy(true)
    setError("")
    try {
      await verifyEmailOtp(email, token, mode)
      onVerified()
    } catch (nextError) {
      setError(nextError.message || t(lang, "otpError"))
      setDigits(Array(LENGTH).fill(""))
      inputs.current[0]?.focus()
    } finally {
      setBusy(false)
    }
  }

  async function submit(event) {
    event.preventDefault()
    await submitCode(code)
  }

  async function resend() {
    if (wait > 0 || busy) return
    setBusy(true)
    setError("")
    try {
      if (mode === "signup") await sendSignupOtp({ email, displayName, next, resend: true })
      else await sendLoginOtp(email, { next, resend: true })
      setOrigin(Date.now())
    } catch (nextError) {
      setError(nextError.message || t(lang, "otpError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="auth-form otp-form" onSubmit={submit}>
      <div className="otp-boxes" onPaste={(event) => writeAt(0, event.clipboardData.getData("text"))}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              inputs.current[index] = node
            }}
            className="otp-box"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={index === 0 ? LENGTH : 1}
            value={digit}
            onChange={(event) => writeAt(index, event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !digits[index] && index > 0) {
                inputs.current[index - 1]?.focus()
              }
            }}
            aria-label={`${t(lang, "otpCode")} ${index + 1}`}
            required={index === 0}
          />
        ))}
      </div>
      {error ? <p className="voice-note">{error}</p> : null}
      <button type="submit" className="listen" disabled={busy || code.length < LENGTH}>
        {busy ? t(lang, "pleaseWait") : t(lang, "otpConfirm")}
      </button>
      <button type="button" className="choice otp-resend" onClick={resend} disabled={busy || wait > 0}>
        {wait > 0 ? t(lang, "otpWait").replace("{s}", String(wait)) : t(lang, "otpResend")}
      </button>
    </form>
  )
}
