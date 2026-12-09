"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { OtpForm } from "@/components/OtpForm"
import { safeNextPath, sendSignupOtp } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  )
}

function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safeNextPath(searchParams.get("next"))
  const { lang, user } = useApp()
  const [displayName, setDisplayName] = useState("")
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
      await sendSignupOtp({ email, displayName })
      setStep("otp")
    } catch (nextError) {
      setError(nextError.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-page">
      <h1>{t(lang, "signUp")}</h1>
      {step === "email" ? (
        <form className="auth-form" onSubmit={submit}>
          <label>
            {t(lang, "displayName")}
            <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
          </label>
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
        <OtpForm lang={lang} mode="signup" email={email} displayName={displayName} onVerified={() => router.replace(next)} />
      )}
      <p className="muted">
        {t(lang, "haveAccount")} <Link href={`/login?next=${encodeURIComponent(next)}`}>{t(lang, "logIn")}</Link>
      </p>
    </div>
  )
}
