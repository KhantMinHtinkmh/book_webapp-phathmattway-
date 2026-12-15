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
  uploadBookCover,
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
  author_bio: "",
  summary: "",
  read_time: 15,
  price_mmk: 25000,
  featured: false,
  published: true,
  epub_path: "",
  cover_url: "",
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
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState("")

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
          author_bio: toUnicode(row.author_bio || ""),
          summary: row.summary || "",
          epub_path: row.epub_path || "",
          cover_url: row.cover_url || "",
          read_time: row.read_time || 15,
          price_mmk: row.price_mmk || 25000,
          featured: Boolean(row.featured),
          published: Boolean(row.published),
        })
        const loaded = parseChapters(row.summary)
        setChapters(ensureChapterCount(loaded, Math.max(5, loaded.length)))
        setChapterIndex(0)
        setCoverPreview(row.cover_url || "")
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
      subtitle: form.subtitle.trim(),
      author: form.author.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      description: form.description.trim(),
      author_bio: form.author_bio.trim(),
      summary: serializeChapters(chapters),
      read_time: Number(form.read_time) || 15,
      price_mmk: Number(form.price_mmk) || 25000,
      featured: Boolean(form.featured),
      published: Boolean(form.published),
      cover_url: form.cover_url || "",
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
        router.replace(`/admin/books/${created.id}`)
        return
      }
      const next = payload()
      if (coverFile && next.slug) next.cover_url = await uploadBookCover(next.slug, coverFile)
      if (epubFile && next.slug) next.epub_path = await uploadBookEpub(next.slug, epubFile)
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
          {t(lang, "adminSubtitle")}
          <input
            value={form.subtitle}
            maxLength={120}
            onChange={(event) => setField("subtitle", toUnicode(event.target.value))}
            placeholder={t(lang, "adminSubtitleHint")}
          />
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
            placeholder={t(lang, "adminBlurbHint")}
          />
        </label>
        <label>
          {t(lang, "adminAuthorBio")}
          <textarea
            className="admin-blurb"
            rows={5}
            maxLength={1200}
            value={form.author_bio}
            onChange={(event) => setField("author_bio", toUnicode(event.target.value))}
            placeholder={t(lang, "adminAuthorBioHint")}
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
        <p className="admin-copy">
          <Link href="/admin/categories">{t(lang, "adminCategoryLink")}</Link>
        </p>
        <label>
          {t(lang, "adminCover")}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(event) => pickCover(event.target.files?.[0] || null)}
          />
        </label>
        {coverPreview ? (
          <div className="admin-cover-preview">
            <img src={coverPreview} alt="" />
            <button
              type="button"
              className="admin-ghost"
              onClick={() => {
                pickCover(null)
                setField("cover_url", "")
                setCoverPreview("")
              }}
            >
              {t(lang, "adminCoverRemove")}
            </button>
          </div>
        ) : null}
        <p className="admin-copy">
          {coverFile
            ? coverFile.name
            : form.cover_url
              ? t(lang, "adminCoverReady")
              : t(lang, "adminCoverHint")}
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
                {chapter.title?.trim() || `${t(lang, "chapter")} ${index + 1}`}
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
            {t(lang, "adminChapterTitle")}
            <input
              value={chapters[chapterIndex]?.title || ""}
              maxLength={80}
              onChange={(event) =>
                setChapters((list) =>
                  list.map((chapter, index) =>
                    index === chapterIndex ? { ...chapter, title: toUnicode(event.target.value) } : chapter
                  )
                )
              }
              placeholder={`${t(lang, "chapter")} ${chapterIndex + 1}`}
            />
          </label>
          <label>
            {t(lang, "adminSummary")} · {chapters[chapterIndex]?.title?.trim() || `${t(lang, "chapter")} ${chapterIndex + 1}`}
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
