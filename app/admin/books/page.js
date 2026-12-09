"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AdminBooksPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [books, setBooks] = useState([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (!authReady || !isAdmin) return
    loadAdminBooks()
      .then(setBooks)
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  return (
    <AdminShell>
      <div className="rail-head">
        <h1>{t(lang, "adminBooks")}</h1>
        <Link href="/admin/books/new" className="choice on">
          {t(lang, "adminNewBook")}
        </Link>
      </div>
      {error ? <p className="voice-note">{error}</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t(lang, "adminTitle")}</th>
              <th>{t(lang, "adminAuthor")}</th>
              <th>{t(lang, "adminStatus")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book.id}>
                <td>{book.title}</td>
                <td>{book.author}</td>
                <td>{book.published ? t(lang, "adminPublished") : t(lang, "adminDraft")}</td>
                <td>
                  <Link href={`/admin/books/${book.id}`}>{t(lang, "adminEdit")}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}
