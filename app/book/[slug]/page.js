"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { t } from "@/lib/i18n"
import { Cover } from "@/components/Cover"
import { BookDock } from "@/components/BookDock"
import { PaymentModal } from "@/components/PaymentModal"
import { useApp } from "@/components/Providers"
import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { isFeatureBlocked } from "@/lib/maintenance"

export default function BookPage() {
  const { slug } = useParams()
  const router = useRouter()
  const { lang, owned, pending, books, ready, ensureBook, rememberBook, user, authReady, maintenance } = useApp()
  const checkoutBlocked = isFeatureBlocked(maintenance, "checkout")
  const [book, setBook] = useState(() => books.find((item) => item.slug === slug) || null)
  const [notice, setNotice] = useState("")
  const [payOpen, setPayOpen] = useState(false)
  const [bioOpen, setBioOpen] = useState(false)

  useEffect(() => {
    if (!authReady) return
    let current = true
    ensureBook(slug, { withSummary: Boolean(user) }).then((next) => {
      if (current) setBook(next)
    })
    rememberBook(slug)
    return () => {
      current = false
    }
  }, [slug, ensureBook, rememberBook, user, authReady])

  if ((!ready && !book) || !authReady) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href="/">{t(lang, "backHome")}</Link>
      </div>
    )
  }

  const text = book[lang]
  const chapters = text.chapters?.length ? text.chapters : []
  const firstChapter = `/book/${book.slug}/chapter/1`
  const readHref = user ? firstChapter : `/login?next=${encodeURIComponent(firstChapter)}`

  async function share() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: text.title, url })
      return
    }
    await navigator.clipboard.writeText(url)
    setNotice(t(lang, "copied"))
  }

  function chapterHref(index) {
    const path = `/book/${book.slug}/chapter/${index + 1}`
    return user ? path : `/login?next=${encodeURIComponent(path)}`
  }

  const bio = text.authorBio || ""
  const bioShort = bio.length > 220 && !bioOpen ? `${bio.slice(0, 220).trim()}…` : bio

  return (
    <article className="detail">
      <div className="detail-bar">
        <button type="button" onClick={() => router.back()} aria-label={t(lang, "back")}>
          ←
        </button>
        <button type="button" onClick={share} aria-label={t(lang, "share")}>
          ↗
        </button>
      </div>
      <div className="detail-hero">
        <Cover book={book} size="lg" />
      </div>
      <div className="detail-intro">
        <h1>{text.title}</h1>
        {text.subtitle ? <p className="detail-subtitle">{text.subtitle}</p> : null}
        <p className="byline">{text.author}</p>
        <p className="detail-meta">
          {book.minutes} {t(lang, "minutes")}
          {text.collection ? ` · ${text.collection}` : ""}
        </p>
      </div>
      <div className="detail-body">
        {text.blurb ? (
          <section className="book-section">
            <h2>{t(lang, "bookDescription")}</h2>
            <p>{text.blurb}</p>
          </section>
        ) : null}
        {chapters.length ? (
          <section className="book-section">
            <h2>{t(lang, "contents")}</h2>
            <ol className="toc">
              {chapters.map((chapter, index) => (
                <li key={`${chapter.title}-${index}`}>
                  <Link href={chapterHref(index)}>
                    <span className="toc-num">{index + 1}</span>
                    <span className="toc-title">{chapter.title || `${t(lang, "chapter")} ${index + 1}`}</span>
                    <span className="toc-go" aria-hidden="true">
                      ›
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {bio ? (
          <section className="book-section">
            <h2>{t(lang, "authorHeading")}</h2>
            <p>
              {bioShort}
              {bio.length > 220 ? (
                <>
                  {" "}
                  <button type="button" className="more-btn" onClick={() => setBioOpen((open) => !open)}>
                    {t(lang, bioOpen ? "less" : "more")}
                  </button>
                </>
              ) : null}
            </p>
          </section>
        ) : null}
        {owned.includes(book.slug) && book.hasEpub ? (
          <Link href={`/library/read/${book.slug}`} className="buy">
            {t(lang, "readInApp")}
          </Link>
        ) : (
          <button type="button" className="buy" onClick={() => setPayOpen(true)}>
            {owned.includes(book.slug)
              ? t(lang, "owned")
              : pending.some((item) => item.slug === book.slug)
                ? t(lang, "pendingChip")
                : t(lang, "buy")}
          </button>
        )}
        {notice ? <p className="voice-note">{notice}</p> : null}
      </div>
      <BookDock lang={lang} readHref={readHref} onListen={() => setNotice(t(lang, "listenSoon"))} />
      {payOpen && checkoutBlocked ? (
        <div className="pay-overlay" role="dialog">
          <div className="pay-card">
            <MaintenanceScreen lang={lang} featureKey="maintCheckout" compact onDismiss={() => setPayOpen(false)} />
          </div>
        </div>
      ) : null}
      {payOpen && !checkoutBlocked ? (
        <PaymentModal
          lang={lang}
          book={book}
          user={user}
          purchased={owned.includes(book.slug)}
          onClose={() => setPayOpen(false)}
          onApproved={async () => {
            const full = await ensureBook(book.slug, { withSummary: Boolean(user) })
            if (full) setBook(full)
            return full || book
          }}
        />
      ) : null}
    </article>
  )
}
