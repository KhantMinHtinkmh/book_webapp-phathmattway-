"use client"

import { useEffect, useState } from "react"
import { AdminShell } from "@/components/AdminShell"
import {
  createAdminBanner,
  deleteAdminBanner,
  loadAdminBanners,
  updateAdminBanner,
  uploadBannerImage,
} from "@/lib/admin"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"
import { useApp } from "@/components/Providers"

export default function AdminBannersPage() {
  const { lang, isAdmin, authReady } = useApp()
  const [rows, setRows] = useState([])
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [href, setHref] = useState("")
  const [file, setFile] = useState(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  function refresh() {
    return loadAdminBanners().then(setRows)
  }

  useEffect(() => {
    if (!authReady || !isAdmin) return
    refresh().catch((next) => setError(next.message || t(lang, "catalogError")))
  }, [authReady, isAdmin, lang])

  async function add(event) {
    event.preventDefault()
    if (!file) {
      setError(t(lang, "adminBannerNeedImage"))
      return
    }
    setBusy(true)
    setError("")
    try {
      const imageUrl = await uploadBannerImage(file)
      await createAdminBanner({
        image_url: imageUrl,
        title: title.trim(),
        subtitle: subtitle.trim(),
        href: href.trim(),
        position: rows.length + 1,
        published: true,
      })
      setTitle("")
      setSubtitle("")
      setHref("")
      setFile(null)
      event.target.reset()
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
      await updateAdminBanner(row.id, {
        title: row.title,
        subtitle: row.subtitle,
        href: row.href,
        position: Number(row.position) || 0,
        published: Boolean(row.published),
      })
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  async function changeImage(row, nextFile) {
    if (!nextFile) return
    setBusy(true)
    setError("")
    try {
      const imageUrl = await uploadBannerImage(nextFile)
      await updateAdminBanner(row.id, { image_url: imageUrl })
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
      await deleteAdminBanner(id)
      await refresh()
    } catch (next) {
      setError(next.message || t(lang, "authError"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminShell title={t(lang, "adminBanners")} meta={`${rows.length} ${t(lang, "adminBanners")}`}>
      <form className="admin-form" onSubmit={add}>
        <label>
          {t(lang, "adminBannerImage")}
          <input type="file" accept="image/*" onChange={(event) => setFile(event.target.files?.[0] || null)} required />
        </label>
        <label>
          {t(lang, "adminTitle")}
          <input value={title} onChange={(event) => setTitle(toUnicode(event.target.value))} />
        </label>
        <label>
          {t(lang, "adminBannerSubtitle")}
          <input value={subtitle} onChange={(event) => setSubtitle(toUnicode(event.target.value))} />
        </label>
        <label>
          {t(lang, "adminBannerLink")}
          <input value={href} onChange={(event) => setHref(event.target.value)} placeholder="/book/..." />
        </label>
        <button type="submit" className="admin-primary" disabled={busy}>
          {t(lang, "adminNewBanner")}
        </button>
      </form>
      {error ? <p className="admin-alert">{error}</p> : null}
      <div className="admin-banner-list">
        {rows.map((row) => (
          <article key={row.id} className="panel admin-banner-card">
            <img src={row.image_url} alt="" />
            <div className="admin-form">
              <label>
                {t(lang, "adminTitle")}
                <input
                  value={row.title}
                  onChange={(event) =>
                    setRows((list) => list.map((item) => (item.id === row.id ? { ...item, title: event.target.value } : item)))
                  }
                />
              </label>
              <label>
                {t(lang, "adminBannerSubtitle")}
                <input
                  value={row.subtitle}
                  onChange={(event) =>
                    setRows((list) =>
                      list.map((item) => (item.id === row.id ? { ...item, subtitle: event.target.value } : item))
                    )
                  }
                />
              </label>
              <label>
                {t(lang, "adminBannerLink")}
                <input
                  value={row.href}
                  onChange={(event) =>
                    setRows((list) => list.map((item) => (item.id === row.id ? { ...item, href: event.target.value } : item)))
                  }
                />
              </label>
              <label>
                #
                <input
                  type="number"
                  value={row.position}
                  onChange={(event) =>
                    setRows((list) =>
                      list.map((item) => (item.id === row.id ? { ...item, position: event.target.value } : item))
                    )
                  }
                />
              </label>
              <label className="choice-row">
                <input
                  type="checkbox"
                  checked={row.published}
                  onChange={(event) =>
                    setRows((list) =>
                      list.map((item) => (item.id === row.id ? { ...item, published: event.target.checked } : item))
                    )
                  }
                />
                {t(lang, "adminPublished")}
              </label>
              <label>
                {t(lang, "changePhoto")}
                <input type="file" accept="image/*" onChange={(event) => changeImage(row, event.target.files?.[0])} />
              </label>
              <div className="choice-row">
                <button type="button" className="admin-primary" onClick={() => saveRow(row)} disabled={busy}>
                  {t(lang, "saveProfile")}
                </button>
                <button type="button" className="admin-ghost" onClick={() => remove(row.id)} disabled={busy}>
                  {t(lang, "adminDelete")}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  )
}
