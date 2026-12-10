"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState } from "react"
import { OtpForm } from "@/components/OtpForm"
import { maskEmail, readOtpPending, safeNextPath } from "@/lib/auth"
import { notifySignup } from "@/lib/notify-admin"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyForm />
    </Suspense>
  )
}

function VerifyForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { lang, user } = useApp()
  const [pending, setPending] = useState(null)

  useEffect(() => {
    const stored = readOtpPending() || {}
    const email = searchParams.get("email") || stored.email || ""
    const mode = searchParams.get("mode") || stored.mode || "login"
    const next = safeNextPath(searchParams.get("next") || stored.next)
    setPending({
      email,
      mode,
      displayName: stored.displayName || "",
      next,
      sentAt: stored.sentAt || Date.now(),
    })
  }, [searchParams])

  useEffect(() => {
    if (user && pending?.email && !readOtpPending()) router.replace(pending.next)
  }, [user, router, pending])

  if (!pending) return null

  if (!pending.email) {
    return (
      <div className="page auth-page">
        <div className="auth-card">
          <h1>{t(lang, "otpTitle")}</h1>
          <p className="muted">{t(lang, "otpMissing")}</p>
          <p className="muted">
            <Link href="/login">{t(lang, "logIn")}</Link>
            {" · "}
            <Link href="/signup">{t(lang, "signUp")}</Link>
          </p>
        </div>
      </div>
    )
  }

  const backHref = pending.mode === "signup" ? `/signup?next=${encodeURIComponent(pending.next)}` : `/login?next=${encodeURIComponent(pending.next)}`

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <p className="otp-kicker">{t(lang, "otpCheckInbox")}</p>
        <h1>{t(lang, "otpTitle")}</h1>
        <p className="muted">{t(lang, "otpSent")}</p>
        <p className="otp-email">{maskEmail(pending.email)}</p>
        <OtpForm
          lang={lang}
          mode={pending.mode}
          email={pending.email}
          displayName={pending.displayName}
          next={pending.next}
          sentAt={pending.sentAt}
          onVerified={async () => {
            if (pending.mode === "signup") await notifySignup()
            router.replace(pending.next)
          }}
        />
        <p className="muted">
          <Link href={backHref}>{t(lang, "otpChangeEmail")}</Link>
        </p>
      </div>
    </div>
  )
}
