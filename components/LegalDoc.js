"use client"

import Link from "next/link"
import { LEGAL_UPDATED, legalDoc } from "@/lib/legal"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

export function LegalDoc({ kind }) {
  const { lang } = useApp()
  const doc = legalDoc(lang, kind)
  const otherHref = kind === "privacy" ? "/terms" : "/privacy"
  const otherLabel = kind === "privacy" ? t(lang, "termsOfService") : t(lang, "privacyPolicy")

  return (
    <article className="page legal-page">
      <p className="legal-kicker">
        <Link href="/login">{t(lang, "back")}</Link>
      </p>
      <h1>{doc.title}</h1>
      <p className="muted">
        {t(lang, "legalUpdated")} {LEGAL_UPDATED}
      </p>
      <p>{doc.intro}</p>
      {doc.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          <p>{section.body}</p>
        </section>
      ))}
      <p className="legal-also">
        {t(lang, "alsoSee")} <Link href={otherHref}>{otherLabel}</Link>
      </p>
    </article>
  )
}
