"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { deleteAdminQuote, loadAdminQuotes, saveAdminQuote } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

const empty = { body: "", attribution: "", position: 1, published: true }

export default function AdminQuotesPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [draft, setDraft] = useState(empty)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return loadAdminQuotes().then(setRows)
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
      await saveAdminQuote(draft)
      setDraft(empty)
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell title={t(lang, "adminQuotes")} meta={t(lang, "adminQuotesHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <form className="admin-form" onSubmit={save}>
        <label>
          {t(lang, "quoteBody")}
          <textarea value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} required />
        </label>
        <label>
          {t(lang, "quoteBy")}
          <input value={draft.attribution} onChange={(event) => setDraft({ ...draft, attribution: event.target.value })} />
        </label>
        <button type="submit" disabled={busy}>
          {draft.id ? t(lang, "save") : t(lang, "adminNewQuote")}
        </button>
      </form>
      <div className="admin-rows">
        {rows.map((row) => (
          <div key={row.id} className="admin-row">
            <span>{row.body}</span>
            <span>{row.attribution}</span>
            <button type="button" onClick={() => setDraft(row)}>
              {t(lang, "adminEdit")}
            </button>
            <button type="button" onClick={() => deleteAdminQuote(row.id).then(refresh)}>
              {t(lang, "adminDelete")}
            </button>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
