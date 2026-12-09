"use client"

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
    <AdminShell>
      <h1>{t(lang, "admin")}</h1>
      {error ? <p className="voice-note">{error}</p> : null}
      <section className="stats">
        <div>
          <strong>{stats?.books ?? "—"}</strong>
          <span>{t(lang, "adminBooks")}</span>
        </div>
        <div>
          <strong>{stats?.published ?? "—"}</strong>
          <span>{t(lang, "adminPublished")}</span>
        </div>
        <div>
          <strong>{stats?.categories ?? "—"}</strong>
          <span>{t(lang, "adminCategories")}</span>
        </div>
        <div>
          <strong>{stats?.accounts ?? "—"}</strong>
          <span>{t(lang, "adminAccounts")}</span>
        </div>
      </section>
      <p className="about">{t(lang, "adminHint")}</p>
    </AdminShell>
  )
}
