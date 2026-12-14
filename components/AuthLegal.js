"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"

export function AuthLegal({ lang }) {
  return (
    <p className="auth-legal">
      {t(lang, "authLegalLead")}{" "}
      <Link href="/terms">{t(lang, "termsOfService")}</Link>
      {t(lang, "authLegalAnd")}
      <Link href="/privacy">{t(lang, "privacyPolicy")}</Link>
      {t(lang, "authLegalEnd")}
    </p>
  )
}
