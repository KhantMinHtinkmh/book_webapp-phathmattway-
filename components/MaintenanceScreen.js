"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"

export function MaintenanceScreen({ lang, featureKey, compact = false, onDismiss }) {
  return (
    <section className={`maint-hero${compact ? " compact" : ""}`} aria-live="polite">
      <div className="maint-glow" aria-hidden="true" />
      <ShelfArt />
      <p className="maint-kicker">{t(lang, "maintBadge")}</p>
      <h1>{t(lang, "maintTitle")}</h1>
      <p className="maint-copy">{t(lang, "maintBody")}</p>
      {featureKey ? (
        <p className="maint-chip">
          <span>{t(lang, "maintClosed")}</span>
          <strong>{t(lang, featureKey)}</strong>
        </p>
      ) : null}
      <p className="maint-note">{t(lang, "maintNote")}</p>
      <div className="maint-actions">
        {compact && onDismiss ? (
          <button type="button" className="maint-home" onClick={onDismiss}>
            {t(lang, "back")}
          </button>
        ) : (
          <Link href="/" className="maint-home">
            {t(lang, "backHome")}
          </Link>
        )}
      </div>
    </section>
  )
}

function ShelfArt() {
  return (
    <svg className="maint-art" viewBox="0 0 280 168" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="maintLamp" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffe8b8" />
          <stop offset="100%" stopColor="#ffb4bc" />
        </linearGradient>
        <linearGradient id="maintBookA" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#ff6b78" />
          <stop offset="100%" stopColor="#d01222" />
        </linearGradient>
        <linearGradient id="maintBookB" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#7c6cff" />
          <stop offset="100%" stopColor="#3d2f8c" />
        </linearGradient>
      </defs>
      <ellipse cx="140" cy="148" rx="92" ry="10" fill="currentColor" opacity="0.12" />
      <rect x="46" y="118" width="188" height="10" rx="3" fill="currentColor" opacity="0.22" />
      <rect x="58" y="78" width="28" height="40" rx="3" fill="url(#maintBookA)" />
      <rect x="90" y="62" width="22" height="56" rx="3" fill="url(#maintBookB)" />
      <rect x="116" y="70" width="34" height="48" rx="4" fill="#f4efe6" />
      <rect x="120" y="78" width="26" height="3" rx="1.5" fill="#c9bfb0" />
      <rect x="120" y="86" width="20" height="3" rx="1.5" fill="#c9bfb0" />
      <rect x="154" y="54" width="18" height="64" rx="3" fill="#ff8d96" />
      <rect x="176" y="84" width="40" height="34" rx="4" transform="rotate(-12 196 101)" fill="#2a2458" />
      <path d="M196 86c18 6 28 22 22 38" fill="none" stroke="#ffb4bc" strokeWidth="2" opacity="0.7" />
      <circle cx="214" cy="48" r="16" fill="url(#maintLamp)" />
      <path d="M214 32v-10M204 38l-8-6M224 38l8-6" stroke="#ffe8b8" strokeWidth="2" strokeLinecap="round" />
      <circle className="maint-spark" cx="48" cy="52" r="3" fill="#ffb4bc" />
      <circle className="maint-spark delay" cx="236" cy="72" r="2.5" fill="#ffe8b8" />
      <circle className="maint-spark" cx="72" cy="36" r="2" fill="#ffffff" />
    </svg>
  )
}
