"use client"

import { useEffect, useState } from "react"
import { AdminBookPicker } from "@/components/AdminBookPicker"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks, slugFromTitle, uploadBannerImage } from "@/lib/admin"
import { deleteAdminPath, loadAdminPaths, saveAdminPath } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

const empty = { title: "", subtitle: "", slug: "", image_url: "", accent: "#5b6cff", position: 1, published: true }

export default function AdminPathsPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [books, setBooks] = useState([])
  const [draft, setDraft] = useState(empty)
  const [bookIds, setBookIds] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return Promise.all([loadAdminPaths(), loadAdminBooks("summary")]).then(([nextRows, nextBooks]) => {
      setRows(nextRows)
      setBooks(nextBooks)
    })
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    refresh().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  function edit(row) {
    setDraft(row)
    setBookIds(row.bookIds || [])
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const slug = draft.slug || slugFromTitle(draft.title)
      await saveAdminPath({ ...draft, slug }, bookIds)
      setDraft(empty)
      setBookIds([])
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function changeImage(file) {
    if (!file) return
    const imageUrl = await uploadBannerImage(file)
    setDraft((current) => ({ ...current, image_url: imageUrl }))
  }

  return (
    <AdminShell title={t(lang, "adminPaths")} meta={t(lang, "adminPathsHint")}>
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
          <input type="file" accept="image/*" onChange={(event) => changeImage(event.target.files?.[0])} />
        </label>
        {draft.image_url ? <img src={draft.image_url} alt="" className="admin-preview" /> : null}
        <label>
          {t(lang, "adminPublished")}
          <input type="checkbox" checked={Boolean(draft.published)} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} />
        </label>
        <AdminBookPicker books={books} selected={bookIds} onChange={setBookIds} />
        <button type="submit" disabled={busy}>
          {draft.id ? t(lang, "save") : t(lang, "adminNewPath")}
        </button>
      </form>
      <div className="admin-rows">
        {rows.map((row) => (
          <div key={row.id} className="admin-row">
            <span>{row.title}</span>
            <span>{(row.bookIds || []).length} {t(lang, "pathBooks")}</span>
            <button type="button" onClick={() => edit(row)}>
              {t(lang, "adminEdit")}
            </button>
            <button type="button" onClick={() => deleteAdminPath(row.id).then(refresh)}>
              {t(lang, "adminDelete")}
            </button>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
