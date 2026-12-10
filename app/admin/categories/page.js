"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { createAdminCategory, deleteAdminCategory, loadAdminCategories, slugFromTitle, updateAdminCategory } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function AdminCategoriesPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return loadAdminCategories().then(setRows)
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    refresh().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  async function add(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      const slug = slugFromTitle(name)
      await createAdminCategory({
        name: name.trim(),
        slug,
        icon: "",
        position: rows.length + 1,
      })
      setName("")
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function saveRow(row) {
    setBusy(true)
    setError("")
    try {
      await updateAdminCategory(row.id, {
        name: row.name,
        slug: row.slug,
        position: Number(row.position) || 0,
      })
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function remove(id) {
    setBusy(true)
    setError("")
    try {
      await deleteAdminCategory(id)
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell title={t(lang, "adminCategories")} meta={`${rows.length} ${t(lang, "adminCategories")}`}>
      <form className="admin-form" onSubmit={add}>
        <label>
          {t(lang, "adminTitle")}
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <button type="submit" className="admin-primary" disabled={busy}>
          {t(lang, "adminNewCategory")}
        </button>
      </form>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t(lang, "adminTitle")}</th>
              <th>Slug</th>
              <th>#</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <input
                    value={row.name}
                    onChange={(event) =>
                      setRows((list) => list.map((item) => (item.id === row.id ? { ...item, name: event.target.value } : item)))
                    }
                  />
                </td>
                <td>
                  <input
                    value={row.slug}
                    onChange={(event) =>
                      setRows((list) => list.map((item) => (item.id === row.id ? { ...item, slug: event.target.value } : item)))
                    }
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={row.position}
                    onChange={(event) =>
                      setRows((list) =>
                        list.map((item) => (item.id === row.id ? { ...item, position: event.target.value } : item))
                      )
                    }
                  />
                </td>
                <td>
                  <button type="button" className="admin-primary" onClick={() => saveRow(row)} disabled={busy}>
                    {t(lang, "saveProfile")}
                  </button>
                  <button type="button" className="admin-ghost" onClick={() => remove(row.id)} disabled={busy}>
                    {t(lang, "adminDelete")}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}
