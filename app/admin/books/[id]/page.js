"use client"

import Link from "next/link"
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
  uploadBookEpub,
} from "@/lib/admin"
import { notifyCatalogChange } from "@/lib/notify-admin"
import { emptyChapter, ensureChapterCount, parseChapters, serializeChapters } from "@/lib/chapters"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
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
  epub_path: "",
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
  const [chapters, setChapters] = useState(() => ensureChapterCount([], 5))
  const [chapterIndex, setChapterIndex] = useState(0)
  const [epubFile, setEpubFile] = useState(null)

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
          title: toUnicode(row.title || ""),
          subtitle: toUnicode(row.subtitle || ""),
          author: toUnicode(row.author || ""),
          category_id: row.category_id || "",
          description: toUnicode(row.description || ""),
          summary: row.summary || "",
          epub_path: row.epub_path || "",
          read_time: row.read_time || 15,
          price_mmk: row.price_mmk || 25000,
          featured: Boolean(row.featured),
          published: Boolean(row.published),
        })
        const loaded = parseChapters(row.summary)
        setChapters(ensureChapterCount(loaded, Math.max(5, loaded.length)))
        setChapterIndex(0)
        setSavedPrice(Number(row.price_mmk) || 25000)
        setSavedPublished(Boolean(row.published))
      })
      .catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, id, isNew, lang])

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function payload() {
    const title = form.title.trim()
    return {
      slug: isNew ? slugFromTitle(title) : form.slug || slugFromTitle(title),
      title,
      subtitle: "",
      author: form.author.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description,
      summary: serializeChapters(chapters),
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
        if (epubFile && created?.slug) {
          const path = await uploadBookEpub(created.slug, epubFile)
          await updateAdminBook(created.id, { epub_path: path })
        }
        router.replace(`/admin/books/${created.id}`)
        return
      }
      const next = payload()
      if (epubFile && next.slug) {
        next.epub_path = await uploadBookEpub(next.slug, epubFile)
      }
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
          <input value={form.title} onChange={(event) => setField("title", toUnicode(event.target.value))} required />
        </label>
        <label>
          {t(lang, "adminAuthor")}
          <input value={form.author} onChange={(event) => setField("author", toUnicode(event.target.value))} required />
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
        <p className="admin-copy">
          <Link href="/admin/categories">{t(lang, "adminCategoryLink")}</Link>
        </p>
        <label>
          {t(lang, "minutes")}
          <input type="number" min="1" value={form.read_time} onChange={(event) => setField("read_time", event.target.value)} />
        </label>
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
        <p className="admin-copy">
          {epubFile
            ? epubFile.name
            : form.epub_path
              ? t(lang, "adminEpubReady")
              : t(lang, "adminEpubHint")}
        </p>
        <div className="admin-chapter-block">
          <p className="admin-copy">{t(lang, "adminChaptersHint")}</p>
          <div className="chapter-tabs" role="tablist" aria-label={t(lang, "chapter")}>
            {chapters.map((chapter, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                aria-selected={index === chapterIndex}
                className={index === chapterIndex ? "on" : ""}
                onClick={() => {
                  setChapters((list) => ensureChapterCount(list, index + 1))
                  setChapterIndex(index)
                }}
              >
                {t(lang, "chapter")} {index + 1}
              </button>
            ))}
            <button
              type="button"
              className="chapter-add"
              onClick={() => {
                setChapters((list) => {
                  const next = [...list, emptyChapter(list.length)]
                  setChapterIndex(next.length - 1)
                  return next
                })
              }}
            >
              {t(lang, "addChapter")}
            </button>
          </div>
          <label>
            {t(lang, "adminSummary")} · {t(lang, "chapter")} {chapterIndex + 1}
            <SummaryEditor
              lang={lang}
              value={chapters[chapterIndex]?.body || ""}
              onChange={(next) =>
                setChapters((list) =>
                  list.map((chapter, index) => (index === chapterIndex ? { ...chapter, body: next } : chapter))
                )
              }
            />
          </label>
          {chapters.length > 1 ? (
            <button
              type="button"
              className="admin-ghost"
              onClick={() => {
                if (chapters.length <= 1) return
                setChapters((list) => list.filter((_, index) => index !== chapterIndex))
                setChapterIndex((current) => Math.max(0, Math.min(current, chapters.length - 2)))
              }}
            >
              {t(lang, "removeChapter")}
            </button>
          ) : null}
        </div>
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
