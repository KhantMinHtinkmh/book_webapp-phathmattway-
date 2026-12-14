"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { AdminChart } from "@/components/AdminChart"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminStats } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

function fillDays(rows, days = 14) {
  const map = new Map((rows || []).map((row) => [String(row.usage_day).slice(0, 10), row]))
  const out = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now)
    date.setDate(now.getDate() - i)
    const label = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Yangon",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date)
    const row = map.get(label)
    out.push({
      label,
      visitors: row?.visitors || 0,
      minutes: row?.minutes || 0,
    })
  }
  return out
}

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

  const series = useMemo(() => fillDays(stats?.usage || []), [stats])

  return (
    <AdminShell title={t(lang, "adminHome")} meta={t(lang, "adminAnalyticsHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-stats">
        <div className="admin-stat">
          <strong>{stats?.todayVisitors ?? "—"}</strong>
          <span>{t(lang, "adminTodayUsers")}</span>
        </div>
        <div className="admin-stat">
          <strong>{stats?.todayMinutes ?? "—"}</strong>
          <span>{t(lang, "adminTodayMinutes")}</span>
        </div>
        <Link href="/admin/books" className="admin-stat">
          <strong>{stats?.accounts ?? "—"}</strong>
          <span>{t(lang, "adminAccounts")}</span>
        </Link>
        <Link href="/admin/books" className="admin-stat">
          <strong>{stats?.published ?? "—"}</strong>
          <span>{t(lang, "adminPublished")}</span>
        </Link>
      </div>
      <div className="admin-charts">
        <AdminChart title={t(lang, "adminUsersChart")} points={series} valueKey="visitors" color="#60a5fa" />
        <AdminChart title={t(lang, "adminTimeChart")} points={series} valueKey="minutes" color="#34d399" />
      </div>
      <div className="admin-stats" style={{ marginTop: 18 }}>
        <Link href="/admin/books" className="admin-stat">
          <strong>{stats?.books ?? "—"}</strong>
          <span>{t(lang, "adminBooks")}</span>
        </Link>
        <Link href="/admin/categories" className="admin-stat">
          <strong>{stats?.categories ?? "—"}</strong>
          <span>{t(lang, "adminCategories")}</span>
        </Link>
        <Link href="/admin/paths" className="admin-stat">
          <strong>{t(lang, "adminPaths")}</strong>
          <span>{t(lang, "adminEdit")}</span>
        </Link>
        <Link href="/admin/maintenance" className="admin-stat">
          <strong>{t(lang, "adminMaintenance")}</strong>
          <span>{t(lang, "maintToggles")}</span>
        </Link>
      </div>
    </AdminShell>
  )
}
