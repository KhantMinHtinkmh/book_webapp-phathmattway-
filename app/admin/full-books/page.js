"use client"

import { useEffect, useState } from "react"
import { AdminBookPicker } from "@/components/AdminBookPicker"
import { AdminShell } from "@/components/AdminShell"
import { loadAdminBooks } from "@/lib/admin"
import { loadAdminFullBooks, saveAdminFullBooks } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AdminFullBooksPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [books, setBooks] = useState([])
  const [selected, setSelected] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!authReady || !isAdmin) return
    Promise.all([loadAdminBooks(), loadAdminFullBooks()])
      .then(([nextBooks, ids]) => {
        setBooks(nextBooks)
        setSelected(ids)
      })
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      await saveAdminFullBooks(selected)
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell title={t(lang, "fullBooks")} meta={t(lang, "adminFullBooksHint")}>
      {error ? <p className="admin-alert">{error}</p> : null}
      <form className="admin-form" onSubmit={save}>
        <AdminBookPicker books={books} selected={selected} onChange={setSelected} />
        <button type="submit" disabled={busy}>
          {t(lang, "save")}
        </button>
      </form>
    </AdminShell>
  )
}
