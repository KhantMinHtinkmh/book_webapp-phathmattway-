"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { signInUser } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function LoginPage() {
  const router = useRouter()
  const { lang, user } = useApp()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) router.replace("/profile")
  }, [user, router])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await signInUser({ email, password })
      router.replace("/profile")
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page auth-page">
      <h1>{t(lang, "logIn")}</h1>
      <form className="auth-form" onSubmit={submit}>
        <label>
          {t(lang, "email")}
          <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          {t(lang, "password")}
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={6}
          />
        </label>
        {error ? <p className="voice-note">{error}</p> : null}
        <button type="submit" className="listen" disabled={busy}>
          {busy ? t(lang, "pleaseWait") : t(lang, "logIn")}
        </button>
      </form>
      <p className="muted">
        {t(lang, "needAccount")} <Link href="/signup">{t(lang, "signUp")}</Link>
      </p>
    </div>
  )
}
