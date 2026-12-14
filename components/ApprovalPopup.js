"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

export function ApprovalPopup() {
  const { lang, approval, dismissApproval } = useApp()
  if (!approval) return null
  return (
    <div className="pay-overlay">
      <div className="pay-card is-success">
        <div className="pay-check" aria-hidden="true">
          ✓
        </div>
        <p className="pay-kicker">{t(lang, "payApprovedKicker")}</p>
        <h2>{t(lang, "payApprovedTitle")}</h2>
        <p>{approval.title}</p>
        <p className="pay-hint">{t(lang, "payApprovedBody")}</p>
        <Link href={`/book/${approval.slug}`} className="pay-paid is-ok" onClick={dismissApproval}>
          {t(lang, "openSummary")}
        </Link>
        <button type="button" className="pay-cancel" onClick={dismissApproval}>
          {t(lang, "done")}
        </button>
      </div>
    </div>
  )
}
