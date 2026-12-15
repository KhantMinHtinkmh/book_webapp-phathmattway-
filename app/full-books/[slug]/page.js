"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Cover } from "@/components/Cover"
import { PaymentModal } from "@/components/PaymentModal"
import { useApp } from "@/components/Providers"
import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { t } from "@/lib/i18n"
import { formatKs } from "@/lib/download-book"
import { isFeatureBlocked } from "@/lib/maintenance"

export default function FullBookPage() {
  const { slug } = useParams()
  const router = useRouter()
  const { lang, owned, pending, books, fullBooks, ready, ensureBook, rememberBook, user, authReady, maintenance } = useApp()
  const checkoutBlocked = isFeatureBlocked(maintenance, "checkout")
  const [book, setBook] = useState(
    () => fullBooks.find((item) => item.slug === slug) || books.find((item) => item.slug === slug) || null
  )
  const [payOpen, setPayOpen] = useState(false)

  useEffect(() => {
    if (!authReady) return
    let current = true
    ensureBook(slug).then((next) => {
      if (current) setBook(next)
    })
    rememberBook(slug)
    return () => {
      current = false
    }
  }, [slug, ensureBook, rememberBook, authReady])

  if ((!ready && !book) || !authReady) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (!book || book.kind !== "full") {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href="/full-books">{t(lang, "fullBooks")}</Link>
      </div>
    )
  }

  const text = book[lang]
  const mine = owned.includes(book.slug) && book.hasEpub

  return (
    <article className="detail">
      <div className="detail-bar">
        <button type="button" onClick={() => router.back()} aria-label={t(lang, "back")}>
          ←
        </button>
        <span />
      </div>
      <div className="detail-hero">
        <Cover book={book} size="lg" />
      </div>
      <div className="detail-intro">
        <h1>{text.title}</h1>
        {text.subtitle ? <p className="detail-subtitle">{text.subtitle}</p> : null}
        <p className="byline">{text.author}</p>
        {text.blurb ? <p className="detail-blurb">{text.blurb}</p> : null}
        <p className="detail-meta">{formatKs(book.price ?? book.priceKs)}</p>
        {mine ? (
          <Link href={`/library/read/${book.slug}`} className="buy">
            {t(lang, "readInApp")}
          </Link>
        ) : (
          <button type="button" className="buy" onClick={() => setPayOpen(true)}>
            {pending.some((item) => item.slug === book.slug) ? t(lang, "pendingChip") : t(lang, "buy")}
          </button>
        )}
      </div>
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
            const full = await ensureBook(book.slug)
            if (full) setBook(full)
            return full || book
          }}
        />
      ) : null}
    </article>
  )
}
