"use client"

import { useEffect, useState } from "react"
import { AdminBookPicker } from "@/components/AdminBookPicker"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks } from "@/lib/admin"
import { deleteAdminRanking, loadAdminRankings, saveAdminRanking } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

const empty = { name: "", subtitle: "", position: 1, published: true }

export default function AdminRankingsPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [books, setBooks] = useState([])
  const [draft, setDraft] = useState(empty)
  const [bookIds, setBookIds] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return Promise.all([loadAdminRankings(), loadAdminBooks("summary")]).then(([nextRows, nextBooks]) => {
      setRows(nextRows)
      setBooks(nextBooks)
    })
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    refresh().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await saveAdminRanking(draft, bookIds)
      setDraft(empty)
      setBookIds([])
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell title={t(lang, "adminRankings")} meta={t(lang, "adminRankingsHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <form className="admin-form" onSubmit={save}>
        <label>
          {t(lang, "adminRankingName")}
          <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
        </label>
        <label>
          {t(lang, "adminBannerSubtitle")}
          <input value={draft.subtitle} onChange={(event) => setDraft({ ...draft, subtitle: event.target.value })} />
        </label>
        <label>
          {t(lang, "adminPublished")}
          <input type="checkbox" checked={Boolean(draft.published)} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} />
        </label>
        <AdminBookPicker books={books} selected={bookIds} onChange={setBookIds} />
        <button type="submit" disabled={busy}>
          {draft.id ? t(lang, "save") : t(lang, "adminNewRanking")}
        </button>
      </form>
      <div className="admin-rows">
        {rows.map((row) => (
          <div key={row.id} className="admin-row">
            <span>{row.name}</span>
            <span>{(row.bookIds || []).length}</span>
            <button
              type="button"
              onClick={() => {
                setDraft(row)
                setBookIds(row.bookIds || [])
              }}
            >
              {t(lang, "adminEdit")}
            </button>
            <button type="button" onClick={() => deleteAdminRanking(row.id).then(refresh)}>
              {t(lang, "adminDelete")}
            </button>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
