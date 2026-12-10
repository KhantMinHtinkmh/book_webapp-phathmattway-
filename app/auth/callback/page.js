"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { completeEmailLink, safeNextPath } from "@/lib/auth"
import { notifySignup } from "@/lib/notify-admin"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AuthCallbackPage() {
  return (
    <Suspense>
      <AuthCallback />
    </Suspense>
  )
}

function AuthCallback() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang } = useApp()
  const [error, setError] = useState("")
  const next = safeNextPath(searchParams.get("next"))

  useEffect(() => {
    let alive = true
    async function finish() {
      try {
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""))
        const type = searchParams.get("type") || hash.get("type") || "email"
        await completeEmailLink({
          tokenHash: searchParams.get("token_hash") || hash.get("token_hash"),
          type,
          code: searchParams.get("code"),
        })
        if (type === "signup") await notifySignup()
        if (alive) router.replace(next)
      } catch (nextError) {
        if (alive) setError(nextError.message || t(lang, "otpError"))
      }
    }
    finish()
    return () => {
      alive = false
    }
  }, [lang, next, router, searchParams])

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <h1>{t(lang, "otpOpening")}</h1>
        {error ? (
          <>
            <p className="voice-note">{error}</p>
            <p className="muted">
              <a href="/verify">{t(lang, "otpTitle")}</a>
            </p>
          </>
        ) : (
          <p className="muted">{t(lang, "pleaseWait")}</p>
        )}
      </div>
    </div>
  )
}
