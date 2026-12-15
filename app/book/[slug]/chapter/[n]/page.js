"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { BookDock } from "@/components/BookDock"
import { PaymentModal } from "@/components/PaymentModal"
import { SummaryBody } from "@/components/SummaryBody"
import { useApp } from "@/components/Providers"
import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { t } from "@/lib/i18n"
import { isFeatureBlocked } from "@/lib/maintenance"

export default function ChapterPage() {
  const { slug, n } = useParams()
  const router = useRouter()
  const { lang, owned, books, ready, ensureBook, rememberBook, user, authReady, maintenance } = useApp()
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
  const chapters = text.chapters || []
  const index = Math.max(0, Number(n) - 1)
  const chapter = chapters[index]
  const nextPath = encodeURIComponent(`/book/${book.slug}/chapter/${index + 1}`)
  const readHref = user ? `/book/${book.slug}/chapter/1` : `/login?next=${encodeURIComponent(`/book/${book.slug}/chapter/1`)}`

  if (!chapter) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href={`/book/${book.slug}`}>{text.title}</Link>
      </div>
    )
  }

  function blockCopy(event) {
    event.preventDefault()
  }

  return (
    <article className="detail chapter-detail">
      <div className="detail-bar">
        <button type="button" onClick={() => router.push(`/book/${book.slug}`)} aria-label={t(lang, "back")}>
          ←
        </button>
        <p className="chapter-bar-title">{text.title}</p>
        <span />
      </div>
      <div className="chapter-view">
        <p className="chapter-kicker">
          {t(lang, "chapter")} {index + 1}
          {chapters.length > 1 ? ` · ${index + 1} / ${chapters.length}` : ""}
        </p>
        <h1 className="chapter-title">{chapter.title || `${t(lang, "chapter")} ${index + 1}`}</h1>
        {user ? (
          <div className="summary-lock" onCopy={blockCopy} onCut={blockCopy} onContextMenu={blockCopy} onDragStart={blockCopy}>
            {chapter.plain || chapter.blocks?.length ? (
              <SummaryBody blocks={chapter.blocks} />
            ) : (
              <p className="muted">{t(lang, "chapterEmpty")}</p>
            )}
          </div>
        ) : (
          <section className="summary-gate">
            <div className="choice-row">
              <Link href={`/login?next=${nextPath}`} className="choice on">
                {t(lang, "logIn")}
              </Link>
              <Link href={`/signup?next=${nextPath}`} className="choice">
                {t(lang, "signUp")}
              </Link>
            </div>
          </section>
        )}
        {index + 1 < chapters.length ? (
          <Link href={`/book/${book.slug}/chapter/${index + 2}`} className="chapter-next">
            {t(lang, "chapter")} {index + 2}: {chapters[index + 1]?.title || `${t(lang, "chapter")} ${index + 2}`}
          </Link>
        ) : null}
        {notice ? <p className="voice-note">{notice}</p> : null}
        {owned.includes(book.slug) && book.hasEpub ? (
          <Link href={`/library/read/${book.slug}`} className="buy">
            {t(lang, "readInApp")}
          </Link>
        ) : (
          <button type="button" className="buy" onClick={() => setPayOpen(true)}>
            {owned.includes(book.slug) ? t(lang, "owned") : t(lang, "buy")}
          </button>
        )}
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
