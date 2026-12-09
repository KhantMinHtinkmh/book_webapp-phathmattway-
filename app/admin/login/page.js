"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { signInAdmin } from "@/lib/auth"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AdminLoginPage() {
  const router = useRouter()
  const { lang, user, isAdmin, authReady } = useApp()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (authReady && user && isAdmin) router.replace("/admin")
  }, [authReady, user, isAdmin, router])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await signInAdmin({ email, password })
      router.replace("/admin")
    } catch {
      setError(t(lang, "adminDenied"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-root">
      <p className="brand">Phat Hmat Tway</p>
      <p className="muted">{t(lang, "admin")}</p>
      <div className="page auth-page">
        <h1>{t(lang, "adminLogIn")}</h1>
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
            {busy ? t(lang, "pleaseWait") : t(lang, "adminLogIn")}
          </button>
        </form>
        <p className="muted">
          <Link href="/">{t(lang, "backHome")}</Link>
        </p>
      </div>
    </div>
  )
}
