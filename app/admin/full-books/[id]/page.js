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
  uploadBookCover,
  uploadBookEpub,
} from "@/lib/admin"
import { loadAdminFullBooks, saveAdminFullBooks } from "@/lib/discover"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
import { useApp } from "@/components/Providers"

const empty = {
  slug: "",
  title: "",
  subtitle: "",
  author: "",
  category_id: "",
  description: "",
  author_bio: "",
  price_mmk: 25000,
  published: true,
  epub_path: "",
  cover_url: "",
}

export default function AdminFullBookEditPage() {
  const { id } = useParams()
  const router = useRouter()
  const isNew = id === "new"
  const { lang, isAdmin, authReady } = useApp()
  const [form, setForm] = useState(empty)
  const [categories, setCategories] = useState([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [epubFile, setEpubFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState("")

  useEffect(() => {
    if (!authReady || !isAdmin) return
    loadAdminCategories().then(setCategories).catch(() => setCategories([]))
    if (isNew) return
    loadAdminBook(id)
      .then((row) => {
        if (!row || row.kind === "summary") {
          setError(t(lang, "notFound"))
          return
        }
        setForm({
          slug: row.slug || "",
          title: toUnicode(row.title || ""),
          subtitle: toUnicode(row.subtitle || ""),
          author: toUnicode(row.author || ""),
          category_id: row.category_id || "",
          description: toUnicode(row.description || ""),
          author_bio: toUnicode(row.author_bio || ""),
          epub_path: row.epub_path || "",
          cover_url: row.cover_url || "",
          price_mmk: row.price_mmk || 25000,
          published: Boolean(row.published),
        })
        setCoverPreview(row.cover_url || "")
      })
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, id, isNew, lang])

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function payload() {
    const title = form.title.trim()
    const base = slugFromTitle(title)
    return {
      slug: isNew ? `${base}-full` : form.slug || `${base}-full`,
      title,
      subtitle: form.subtitle.trim(),
      author: form.author.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description.trim(),
      author_bio: form.author_bio.trim(),
      summary: "",
      read_time: 0,
      price_mmk: Number(form.price_mmk) || 25000,
      featured: false,
      published: Boolean(form.published),
      cover_url: form.cover_url || "",
      kind: "full",
    }
  }

  function pickCover(file) {
    setCoverFile(file || null)
    if (coverPreview && coverPreview.startsWith("blob:")) URL.revokeObjectURL(coverPreview)
    setCoverPreview(file ? URL.createObjectURL(file) : form.cover_url || "")
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setError("")
    try {
      if (isNew) {
        const created = await createAdminBook(payload())
        const extras = {}
        if (coverFile && created?.slug) extras.cover_url = await uploadBookCover(created.slug, coverFile)
        if (epubFile && created?.slug) extras.epub_path = await uploadBookEpub(created.slug, epubFile)
        if (Object.keys(extras).length) await updateAdminBook(created.id, extras)
        const shelf = await loadAdminFullBooks()
        await saveAdminFullBooks([...shelf.filter((item) => item !== created.id), created.id])
        router.replace(`/admin/full-books/${created.id}`)
        return
      }
      const next = payload()
      if (coverFile && next.slug) next.cover_url = await uploadBookCover(next.slug, coverFile)
      if (epubFile && next.slug) next.epub_path = await uploadBookEpub(next.slug, epubFile)
      await updateAdminBook(id, next)
      router.replace("/admin/full-books")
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
      const shelf = await loadAdminFullBooks()
      await saveAdminFullBooks(shelf.filter((item) => String(item) !== String(id)))
      router.replace("/admin/full-books")
    } catch (next) {
      setError(next.message || t(lang, "authError"))
      setBusy(false)
    }
  }

  return (
    <AdminShell title={isNew ? t(lang, "adminNewFullBook") : t(lang, "adminEdit")} meta={form.title || t(lang, "fullBooks")}>
      <form className="admin-form" onSubmit={save}>
        <label>
          {t(lang, "adminTitle")}
          <input value={form.title} onChange={(event) => setField("title", toUnicode(event.target.value))} required />
        </label>
        <label>
          {t(lang, "adminSubtitle")}
          <input value={form.subtitle} maxLength={120} onChange={(event) => setField("subtitle", toUnicode(event.target.value))} />
        </label>
        <label>
          {t(lang, "adminAuthor")}
          <input value={form.author} onChange={(event) => setField("author", toUnicode(event.target.value))} required />
        </label>
        <label>
          {t(lang, "adminBlurb")}
          <textarea
            className="admin-blurb"
            rows={4}
            maxLength={400}
            value={form.description}
            onChange={(event) => setField("description", toUnicode(event.target.value))}
          />
        </label>
        <label>
          {t(lang, "adminCategories")}
          <select value={form.category_id} onChange={(event) => setField("category_id", event.target.value)}>
            <option value="">{t(lang, "adminCategories")}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t(lang, "adminCover")}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => pickCover(event.target.files?.[0] || null)}
          />
        </label>
        {coverPreview ? <img className="admin-preview" src={coverPreview} alt="" /> : null}
        <p className="admin-copy">{coverFile ? coverFile.name : form.cover_url ? t(lang, "adminCoverReady") : t(lang, "adminCoverHint")}</p>
        <label>
          {t(lang, "price")}
          <input type="number" min="0" value={form.price_mmk} onChange={(event) => setField("price_mmk", event.target.value)} />
        </label>
        <label>
          {t(lang, "adminEpub")}
          <input
            type="file"
            accept=".epub,application/epub+zip"
            onChange={(event) => setEpubFile(event.target.files?.[0] || null)}
          />
        </label>
        <p className="admin-copy">{epubFile ? epubFile.name : form.epub_path ? t(lang, "adminEpubReady") : t(lang, "adminEpubHint")}</p>
        <label className="choice-row">
          <input type="checkbox" checked={form.published} onChange={(event) => setField("published", event.target.checked)} />
          {t(lang, "adminPublished")}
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
