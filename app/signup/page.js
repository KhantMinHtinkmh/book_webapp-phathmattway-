"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { readOtpPending, safeNextPath, sendSignupOtp } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
import { AuthLegal } from "@/components/AuthLegal"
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
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user && !readOtpPending()) router.replace(next)
  }, [user, router, next])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      if (password !== confirm) throw new Error(t(lang, "passwordMismatch"))
      await sendSignupOtp({ email, password, displayName, next })
      router.push(`/verify?mode=signup&email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`)
    } catch (nextError) {
      setError(nextError.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <h1>{t(lang, "signUp")}</h1>
        <p className="muted">{t(lang, "otpSignupHint")}</p>
        <form className="auth-form" onSubmit={submit}>
          <label>
            {t(lang, "displayName")}
            <input value={displayName} onChange={(event) => setDisplayName(toUnicode(event.target.value))} required />
          </label>
          <label>
            {t(lang, "email")}
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label>
            {t(lang, "password")}
            <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
          </label>
          <label>
            {t(lang, "confirmPassword")}
            <input type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required minLength={6} />
          </label>
          {error ? <p className="voice-note">{error}</p> : null}
          <button type="submit" className="listen" disabled={busy}>
            {busy ? t(lang, "pleaseWait") : t(lang, "sendOtp")}
          </button>
        </form>
        <p className="muted">
          {t(lang, "haveAccount")} <Link href={`/login?next=${encodeURIComponent(next)}`}>{t(lang, "logIn")}</Link>
        </p>
        <AuthLegal lang={lang} />
      </div>
    </div>
  )
}