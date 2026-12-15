"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks } from "@/lib/admin"
import { loadAdminFullBooks, saveAdminFullBooks } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AdminFullBooksPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [shelf, setShelf] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return Promise.all([loadAdminBooks("full"), loadAdminFullBooks()]).then(([nextRows, ids]) => {
      setRows(nextRows)
      setShelf(ids)
    })
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    refresh().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  const ordered = useMemo(() => {
    const byId = new Map(rows.map((row) => [row.id, row]))
    const seen = new Set()
    const list = []
    for (const id of shelf) {
      const row = byId.get(id)
      if (row) {
        list.push(row)
        seen.add(id)
      }
    }
    for (const row of rows) {
      if (!seen.has(row.id)) list.push(row)
    }
    return list
  }, [rows, shelf])

  async function persistOrder(list) {
    setBusy(true)
    setError("")
    try {
      const ids = list.map((row) => row.id)
      setShelf(ids)
      await saveAdminFullBooks(ids)
    } catch (next) {
      setError(next.message || t(lang, "authError"))
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  function move(index, dir) {
    const swap = index + dir
    if (swap < 0 || swap >= ordered.length) return
    const next = ordered.slice()
    ;[next[index], next[swap]] = [next[swap], next[index]]
    persistOrder(next)
  }

  return (
    <AdminShell
      title={t(lang, "fullBooks")}
      meta={t(lang, "adminFullBooksHint")}
      action={
        <Link href="/admin/full-books/new" className="admin-primary">
          {t(lang, "adminNewFullBook")}
        </Link>
      }
    >
      <p className="admin-copy">{t(lang, "adminFullBooksHint")}</p>
      <p>
        <Link href="/admin/full-books/new" className="admin-primary">
          {t(lang, "adminNewFullBook")}
        </Link>
      </p>
      {error ? <p className="admin-alert">{error}</p> : null}
      {ordered.length === 0 ? <p className="admin-empty">{t(lang, "fullBooksEmpty")}</p> : null}
      {ordered.length > 0 ? (
        <ul className="admin-cat-list">
          {ordered.map((row, index) => (
            <li key={row.id}>
              <Link href={`/admin/full-books/${row.id}`}>{row.title}</Link>
              <span className="admin-order">
                {index + 1}
                <button type="button" onClick={() => move(index, -1)} disabled={busy || index === 0}>
                  ↑
                </button>
                <button type="button" onClick={() => move(index, 1)} disabled={busy || index === ordered.length - 1}>
                  ↓
                </button>
              </span>
              <span>{row.epub_path ? t(lang, "epubAttached") : ""}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </AdminShell>
  )
}
