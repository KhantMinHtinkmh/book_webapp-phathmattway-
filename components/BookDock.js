"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"

export function BookDock({ lang, readHref, onListen }) {
  return (
    <div className="book-dock">
      <button type="button" className="book-dock-btn" onClick={onListen}>
        <ListenIcon />
        {t(lang, "listen")}
      </button>
      <Link href={readHref} className="book-dock-btn">
        <ReadIcon />
        {t(lang, "read")}
      </Link>
    </div>
  )
}

function ListenIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12v2a8 8 0 0 0 16 0v-2" />
      <rect x="2" y="9" width="4" height="7" rx="2" />
      <rect x="18" y="9" width="4" height="7" rx="2" />
    </svg>
  )
}

function ReadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5h7a3 3 0 0 1 3 3v13H7a3 3 0 0 0-3 3V5Z" />
      <path d="M20 5h-7a3 3 0 0 0-3 3v13h7a3 3 0 0 1 3 3V5Z" />
    </svg>
  )
}
