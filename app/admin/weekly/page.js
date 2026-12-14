"use client"

import { useEffect, useMemo, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks, updateAdminBook } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
import { useApp } from "@/components/Providers"

export default function AdminWeeklyPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [books, setBooks] = useState([])
  const [query, setQuery] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState("")

  useEffect(() => {
    if (!authReady || !isAdmin) return
    loadAdminBooks()
      .then(setBooks)
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  const filtered = useMemo(() => {
    const needle = toUnicode(query).trim().toLowerCase()
    const list = books.filter((book) => {
      if (!needle) return true
      return `${book.title} ${book.author} ${book.slug}`.toLowerCase().includes(needle)
    })
    return list.slice().sort((a, b) => Number(b.featured) - Number(a.featured) || b.id - a.id)
  }, [books, query])

  const picked = books.filter((book) => book.featured).length

  async function toggle(book) {
    setBusy(book.id)
    setError("")
    try {
      const featured = !book.featured
      await updateAdminBook(book.id, { featured })
      setBooks((current) => current.map((row) => (row.id === book.id ? { ...row, featured } : row)))
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy("")
    }
  }

  return (
    <AdminShell title={t(lang, "weeklyPicks")} meta={t(lang, "weeklyPicksHint")}>
      <p className="muted">
        {picked} {t(lang, "weeklyPicks")}
      </p>
      <div className="admin-toolbar">
        <input
          className="admin-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t(lang, "searchPlaceholder")}
        />
      </div>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-rows">
        {filtered.map((book) => (
          <label key={book.id} className={`admin-row admin-weekly-row${book.featured ? " is-on" : ""}`}>
            <input
              type="checkbox"
              checked={Boolean(book.featured)}
              disabled={busy === book.id}
              onChange={() => toggle(book)}
            />
            <span>{book.title}</span>
            <span>{book.author}</span>
            <span className={book.published ? "ok" : "wait"}>
              {book.published ? t(lang, "adminPublished") : t(lang, "adminDraft")}
            </span>
          </label>
        ))}
      </div>
    </AdminShell>
  )
}
