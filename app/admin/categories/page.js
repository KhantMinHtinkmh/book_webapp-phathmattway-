"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import { createAdminCategory, deleteAdminCategory, loadAdminCategories, slugFromTitle, updateAdminCategory } from "@/lib/admin"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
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
    const nextName = name.trim()
    if (!nextName) return
    setBusy(true)
    setError("")
    try {
      await createAdminCategory({
        name: nextName,
        slug: slugFromTitle(nextName),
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

  async function saveRow(row, index) {
    const nextName = String(row.name || "").trim()
    if (!nextName) return
    setBusy(true)
    setError("")
    try {
      await updateAdminCategory(row.id, {
        name: nextName,
        slug: slugFromTitle(nextName) || row.slug,
        position: Number(index) + 1,
      })
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function persistOrder(list) {
    const ranked = list.map((row, index) => ({ ...row, position: index + 1 }))
    setRows(ranked)
    setBusy(true)
    setError("")
    try {
      await Promise.all(ranked.map((row) => updateAdminCategory(row.id, { position: row.position })))
    } catch (next) {
      setError(next.message || t(lang, "authError"))
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  function move(index, dir) {
    const swap = index + dir
    if (swap < 0 || swap >= rows.length) return
    const next = rows.slice()
    ;[next[index], next[swap]] = [next[swap], next[index]]
    persistOrder(next)
  }

  async function remove(row) {
    if (!window.confirm(`${t(lang, "adminDelete")} “${row.name}”?`)) return
    setBusy(true)
    setError("")
    try {
      await deleteAdminCategory(row.id)
      const remaining = rows.filter((item) => item.id !== row.id).map((item, index) => ({ ...item, position: index + 1 }))
      await Promise.all(remaining.map((item) => updateAdminCategory(item.id, { position: item.position })))
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell title={t(lang, "adminCategories")} meta={`${rows.length} ${t(lang, "adminCategories")}`}>
      <p className="admin-copy">{t(lang, "adminCategoryHint")}</p>
      <form className="admin-form admin-inline-form" onSubmit={add}>
        <label>
          {t(lang, "adminTitle")}
          <input
            value={name}
            onChange={(event) => setName(toUnicode(event.target.value))}
            placeholder={t(lang, "adminNewCategory")}
            required
          />
        </label>
        <button type="submit" className="admin-primary" disabled={busy}>
          {t(lang, "adminNewCategory")}
        </button>
      </form>
      {error ? <p className="admin-alert">{error}</p> : null}
      {rows.length === 0 ? <p className="admin-empty">{t(lang, "adminCategoryEmpty")}</p> : null}
      {rows.length > 0 ? (
        <ul className="admin-cat-list">
          {rows.map((row, index) => (
            <li key={row.id}>
              <input
                value={row.name}
                onChange={(event) =>
                  setRows((list) =>
                    list.map((item) => (item.id === row.id ? { ...item, name: toUnicode(event.target.value) } : item))
                  )
                }
                aria-label={t(lang, "adminTitle")}
              />
              <span className="admin-order">
                {index + 1}
                <button type="button" onClick={() => move(index, -1)} disabled={busy || index === 0} aria-label="Up">
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={busy || index === rows.length - 1}
                  aria-label="Down"
                >
                  ↓
                </button>
              </span>
              <button type="button" className="admin-primary" onClick={() => saveRow(row, index)} disabled={busy}>
                {t(lang, "saveProfile")}
              </button>
              <button type="button" className="admin-ghost" onClick={() => remove(row)} disabled={busy}>
                {t(lang, "adminDelete")}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </AdminShell>
  )
}
