"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminStats } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AdminHomePage() {
  const { lang, isAdmin, authReady } = useApp()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!authReady || !isAdmin) return
    loadAdminStats()
      .then(setStats)
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  return (
    <AdminShell title={t(lang, "adminHome")} meta={t(lang, "adminHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-stats">
        <Link href="/admin/books" className="admin-stat">
          <strong>{stats?.books ?? "—"}</strong>
          <span>{t(lang, "adminBooks")}</span>
        </Link>
        <Link href="/admin/books" className="admin-stat">
          <strong>{stats?.published ?? "—"}</strong>
          <span>{t(lang, "adminPublished")}</span>
        </Link>
        <Link href="/admin/categories" className="admin-stat">
          <strong>{stats?.categories ?? "—"}</strong>
          <span>{t(lang, "adminCategories")}</span>
        </Link>
        <Link href="/admin/weekly" className="admin-stat">
          <strong>{t(lang, "weeklyPicks")}</strong>
          <span>{t(lang, "adminEdit")}</span>
        </Link>
        <Link href="/admin/telegram" className="admin-stat">
          <strong>{t(lang, "adminTelegram")}</strong>
          <span>{t(lang, "telegramGetCode")}</span>
        </Link>
        <Link href="/admin/maintenance" className="admin-stat">
          <strong>{t(lang, "adminMaintenance")}</strong>
          <span>{t(lang, "maintToggles")}</span>
        </Link>
      </div>
    </AdminShell>
  )
}
