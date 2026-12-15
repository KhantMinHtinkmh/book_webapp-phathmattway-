"use client"

import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
import { useApp } from "@/components/Providers"

const PAGE_SIZE = 10

export default function AdminBooksPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [books, setBooks] = useState([])
  const [error, setError] = useState("")
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState("all")
  const [page, setPage] = useState(0)

  useEffect(() => {
    if (!authReady || !isAdmin) return
    loadAdminBooks("summary")
      .then(setBooks)
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  const filtered = useMemo(() => {
    const needle = toUnicode(query).trim().toLowerCase()
    return books.filter((book) => {
      if (tab === "published" && !book.published) return false
      if (tab === "draft" && book.published) return false
      if (tab === "weekly" && !book.featured) return false
      if (!needle) return true
      return `${book.title} ${book.author} ${book.slug}`.toLowerCase().includes(needle)
    })
  }, [books, query, tab])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pages - 1)
  const slice = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  useEffect(() => {
    setPage(0)
  }, [query, tab])

  return (
    <AdminShell
      title={t(lang, "adminBooks")}
      meta={`${filtered.length} ${t(lang, "books")}`}
      action={
        <Link href="/admin/books/new" className="admin-primary">
          {t(lang, "adminNewBook")}
        </Link>
      }
    >
      <div className="admin-toolbar">
        <div className="admin-tabs">
          <button type="button" className={tab === "all" ? "on" : ""} onClick={() => setTab("all")}>
            {t(lang, "allCategories")}
          </button>
          <button type="button" className={tab === "published" ? "on" : ""} onClick={() => setTab("published")}>
            {t(lang, "adminPublished")}
          </button>
          <button type="button" className={tab === "draft" ? "on" : ""} onClick={() => setTab("draft")}>
            {t(lang, "adminDraft")}
          </button>
          <button type="button" className={tab === "weekly" ? "on" : ""} onClick={() => setTab("weekly")}>
            {t(lang, "weeklyPicks")}
          </button>
        </div>
        <input
          className="admin-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t(lang, "searchPlaceholder")}
        />
      </div>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-rows">
        <div className="admin-row admin-row-head">
          <span>ID</span>
          <span>{t(lang, "adminTitle")}</span>
          <span>{t(lang, "adminAuthor")}</span>
          <span>{t(lang, "price")}</span>
          <span>{t(lang, "adminStatus")}</span>
          <span>{t(lang, "adminEdit")}</span>
        </div>
        {slice.map((book) => (
          <Link key={book.id} href={`/admin/books/${book.id}`} className="admin-row">
            <span>#{book.id}</span>
            <span>{book.title}</span>
            <span>{book.author}</span>
            <span>{book.price_mmk} MMK</span>
            <span className={book.published ? "ok" : "wait"}>
              {book.published ? t(lang, "adminPublished") : t(lang, "adminDraft")}
            </span>
            <span>›</span>
          </Link>
        ))}
      </div>
      <div className="admin-pager">
        <span>
          {filtered.length ? safePage * PAGE_SIZE + 1 : 0}–{Math.min(filtered.length, safePage * PAGE_SIZE + PAGE_SIZE)} / {filtered.length}
        </span>
        <div>
          {Array.from({ length: pages }, (_, index) => (
            <button key={index} type="button" className={index === safePage ? "on" : ""} onClick={() => setPage(index)}>
              {index + 1}
            </button>
          )).slice(Math.max(0, safePage - 2), safePage + 3)}
        </div>
      </div>
    </AdminShell>
  )
}
