"use client"

import { useEffect, useState } from "react"
import { AdminBookPicker } from "@/components/AdminBookPicker"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks, slugFromTitle, uploadBannerImage } from "@/lib/admin"
import { deleteAdminCollection, loadAdminCollections, saveAdminCollection } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

const empty = { title: "", subtitle: "", slug: "", image_url: "", position: 1, published: true }

export default function AdminCollectionsPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [books, setBooks] = useState([])
  const [draft, setDraft] = useState(empty)
  const [bookIds, setBookIds] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return Promise.all([loadAdminCollections(), loadAdminBooks("summary")]).then(([nextRows, nextBooks]) => {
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
      await saveAdminCollection({ ...draft, slug: draft.slug || slugFromTitle(draft.title) }, bookIds)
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
    <AdminShell title={t(lang, "adminCollections")} meta={t(lang, "adminCollectionsHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <form className="admin-form" onSubmit={save}>
        <label>
          {t(lang, "adminTitle")}
          <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required />
        </label>
        <label>
          {t(lang, "adminBannerSubtitle")}
          <input value={draft.subtitle} onChange={(event) => setDraft({ ...draft, subtitle: event.target.value })} />
        </label>
        <label>
          {t(lang, "adminBannerImage")}
          <input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && uploadBannerImage(event.target.files[0]).then((url) => setDraft((current) => ({ ...current, image_url: url })))} />
        </label>
        {draft.image_url ? <img src={draft.image_url} alt="" className="admin-preview" /> : null}
        <AdminBookPicker books={books} selected={bookIds} onChange={setBookIds} />
        <button type="submit" disabled={busy}>
          {draft.id ? t(lang, "save") : t(lang, "adminNewCollection")}
        </button>
      </form>
      <div className="admin-rows">
        {rows.map((row) => (
          <div key={row.id} className="admin-row">
            <span>{row.title}</span>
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
            <button type="button" onClick={() => deleteAdminCollection(row.id).then(refresh)}>
              {t(lang, "adminDelete")}
            </button>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
