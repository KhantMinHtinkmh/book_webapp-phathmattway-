"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import {
  createAdminBook,
  deleteAdminBook,
  loadAdminBook,
  loadAdminCategories,
  slugFromTitle,
  updateAdminBook,
} from "@/lib/admin"
import { notifyCatalogChange } from "@/lib/notify-admin"
import { t } from "@/lib/i18n"
import { SummaryEditor } from "@/components/SummaryEditor"
import { useApp } from "@/components/Providers"

const empty = {
  slug: "",
  title: "",
  subtitle: "",
  author: "",
  category_id: "",
  description: "",
  summary: "",
  read_time: 15,
  price_mmk: 25000,
  featured: false,
  published: true,
}

export default function AdminBookEditPage() {
  const { id } = useParams()
  const router = useRouter()
  const isNew = id === "new"
  const { lang, isAdmin, authReady } = useApp()
  const [form, setForm] = useState(empty)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [savedPrice, setSavedPrice] = useState(25000)
  const [savedPublished, setSavedPublished] = useState(true)

  useEffect(() => {
    if (!authReady || !isAdmin) return
    loadAdminCategories().then(setCategories).catch(() => setCategories([]))
    if (isNew) return
    loadAdminBook(id)
      .then((row) => {
        if (!row) {
          setError(t(lang, "notFound"))
          return
        }
        setForm({
          slug: row.slug || "",
          title: row.title || "",
          subtitle: row.subtitle || "",
          author: row.author || "",
          category_id: row.category_id || "",
          description: row.description || "",
          summary: row.summary || "",
          read_time: row.read_time || 15,
          price_mmk: row.price_mmk || 25000,
          featured: Boolean(row.featured),
          published: Boolean(row.published),
        })
        setSavedPrice(Number(row.price_mmk) || 25000)
        setSavedPublished(Boolean(row.published))
      })
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, id, isNew, lang])

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function payload() {
    return {
      slug: form.slug || slugFromTitle(form.title),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      author: form.author.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description,
      summary: form.summary,
      read_time: Number(form.read_time) || 15,
      price_mmk: Number(form.price_mmk) || 25000,
      featured: Boolean(form.featured),
      published: Boolean(form.published),
    }
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      if (isNew) {
        const created = await createAdminBook(payload())
        router.replace(`/admin/books/${created.id}`)
        return
      }
      const next = payload()
      await updateAdminBook(id, next)
      if (Number(next.price_mmk) !== Number(savedPrice)) {
        await notifyCatalogChange({ kind: "price", title: next.title, from: savedPrice, to: next.price_mmk })
      }
      if (savedPublished && !next.published) {
        await notifyCatalogChange({ kind: "unpublished", title: next.title })
      }
      router.replace("/admin/books")
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (isNew) return
    setBusy(true)
    try {
      await deleteAdminBook(id)
      router.replace("/admin/books")
    } catch (next) {
      setError(next.message || t(lang, "authError"))
      setBusy(false)
    }
  }

  return (
    <AdminShell title={isNew ? t(lang, "adminNewBook") : t(lang, "adminEdit")} meta={form.title || t(lang, "adminBooks")}>
      <form className="admin-form" onSubmit={save}>
        <label>
          {t(lang, "adminTitle")}
          <input
            value={form.title}
            onChange={(event) => {
              const title = event.target.value
              setForm((current) => ({
                ...current,
                title,
                slug: isNew && !current.slug ? slugFromTitle(title) : current.slug,
              }))
            }}
            required
          />
        </label>
        <label>
          Slug
          <input value={form.slug} onChange={(event) => setField("slug", event.target.value)} required />
        </label>
        <label>
          {t(lang, "adminSubtitle")}
          <input value={form.subtitle} onChange={(event) => setField("subtitle", event.target.value)} />
        </label>
        <label>
          {t(lang, "adminAuthor")}
          <input value={form.author} onChange={(event) => setField("author", event.target.value)} required />
        </label>
        <label>
          {t(lang, "adminCategories")}
          <select value={form.category_id} onChange={(event) => setField("category_id", event.target.value)} required>
            <option value="">{t(lang, "adminCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "minutes")}
          <input type="number" min="1" value={form.read_time} onChange={(event) => setField("read_time", event.target.value)} />
        </label>
        <label>
          {t(lang, "price")}
          <input type="number" min="0" value={form.price_mmk} onChange={(event) => setField("price_mmk", event.target.value)} />
        </label>
        <label>
          {t(lang, "adminSummary")}
          <SummaryEditor lang={lang} value={form.summary} onChange={(next) => setField("summary", next)} />
        </label>
        <label className="choice-row">
          <input type="checkbox" checked={form.published} onChange={(event) => setField("published", event.target.checked)} />
          {t(lang, "adminPublished")}
        </label>
        <label className="choice-row">
          <input type="checkbox" checked={form.featured} onChange={(event) => setField("featured", event.target.checked)} />
          {t(lang, "weeklyPicks")}
        </label>
        {error ? <p className="admin-alert">{error}</p> : null}
        <button type="submit" className="admin-primary" disabled={busy}>
          {busy ? t(lang, "pleaseWait") : t(lang, "saveProfile")}
        </button>
        {!isNew ? (
          <button type="button" className="admin-ghost" onClick={remove} disabled={busy}>
            {t(lang, "adminDelete")}
          </button>
        ) : null}
      </form>
    </AdminShell>
  )
}
