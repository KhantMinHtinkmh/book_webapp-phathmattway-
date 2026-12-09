"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { OtpForm } from "@/components/OtpForm"
import { safeNextPath, sendLoginOtp } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safeNextPath(searchParams.get("next"))
  const { lang, user } = useApp()
  const [email, setEmail] = useState("")
  const [step, setStep] = useState("email")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) router.replace(next)
  }, [user, router, next])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await sendLoginOtp(email)
      setStep("otp")
    } catch (nextError) {
      setError(nextError.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-page">
      <h1>{t(lang, "logIn")}</h1>
      {step === "email" ? (
        <form className="auth-form" onSubmit={submit}>
          <label>
            {t(lang, "email")}
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          {error ? <p className="voice-note">{error}</p> : null}
          <button type="submit" className="listen" disabled={busy}>
            {busy ? t(lang, "pleaseWait") : t(lang, "sendOtp")}
          </button>
        </form>
      ) : (
        <OtpForm lang={lang} mode="login" email={email} onVerified={() => router.replace(next)} />
      )}
      <p className="muted">
        {t(lang, "needAccount")} <Link href={`/signup?next=${encodeURIComponent(next)}`}>{t(lang, "signUp")}</Link>
      </p>
    </div>
  )
}
