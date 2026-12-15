"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { t } from "@/lib/i18n"
import { downloadPurchasedBook } from "@/lib/download-book"
import { Cover } from "@/components/Cover"
import { PaymentModal } from "@/components/PaymentModal"
import { ChapterReader } from "@/components/ChapterReader"
import { useApp } from "@/components/Providers"
import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { isFeatureBlocked } from "@/lib/maintenance"

export default function BookPage() {
  const { slug } = useParams()
  const router = useRouter()
  const { lang, owned, pending, ownBook, books, ready, ensureBook, rememberBook, user, authReady, maintenance } = useApp()
  const checkoutBlocked = isFeatureBlocked(maintenance, "checkout")
  const [book, setBook] = useState(() => books.find((item) => item.slug === slug) || null)
  const [notice, setNotice] = useState("")
  const [payOpen, setPayOpen] = useState(false)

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
  const canRead = Boolean(user)
  const next = encodeURIComponent(`/book/${book.slug}`)

  async function share() {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: text.title, url })
      return
    }
    await navigator.clipboard.writeText(url)
    setNotice(t(lang, "copied"))
  }

  function blockCopy(event) {
    event.preventDefault()
  }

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
        <div className="detail-intro">
          <h1>{text.title}</h1>
          <p className="byline">
            {t(lang, "by")} {text.author}
          </p>
          <p className="detail-meta">
            {book.minutes} {t(lang, "minutes")}
            {text.collection ? ` · ${text.collection}` : ""}
          </p>
          <button type="button" className="buy" onClick={() => setPayOpen(true)}>
            {owned.includes(book.slug)
              ? t(lang, "owned")
              : pending.some((item) => item.slug === book.slug)
                ? t(lang, "pendingChip")
                : t(lang, "buy")}
          </button>
          {owned.includes(book.slug) && book.hasEpub ? (
            <button
              type="button"
              className="buy-ghost"
              onClick={() => downloadPurchasedBook(book, lang, user)}
            >
              {t(lang, "downloadEpub")}
            </button>
          ) : null}
        </div>
      </div>
      {canRead ? (
        <div className="detail-read">
          {notice ? <p className="voice-note">{notice}</p> : null}
          <div
            className="summary-lock"
            onCopy={blockCopy}
            onCut={blockCopy}
            onContextMenu={blockCopy}
            onDragStart={blockCopy}
          >
            <ChapterReader lang={lang} chapters={text.chapters || []} />
          </div>
        </div>
      ) : (
        <section className="summary-gate">
          <div className="choice-row">
            <Link href={`/login?next=${next}`} className="choice on">
              {t(lang, "logIn")}
            </Link>
            <Link href={`/signup?next=${next}`} className="choice">
              {t(lang, "signUp")}
            </Link>
          </div>
        </section>
      )}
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
            ownBook(book.slug)
            const full = await ensureBook(book.slug, { withSummary: Boolean(user) })
            if (full) setBook(full)
            return full || book
          }}
        />
      ) : null}
    </article>
  )
}
