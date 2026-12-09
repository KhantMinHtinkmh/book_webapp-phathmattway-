"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { t } from "@/lib/i18n"
import { Cover } from "@/components/Cover"
import { SummaryBody } from "@/components/SummaryBody"
import { useApp } from "@/components/Providers"

export default function BookPage() {
  const { slug } = useParams()
  const router = useRouter()
  const { lang, owned, togglePlay, player, voiceNote, books, ready, ensureBook, user, authReady } = useApp()
  const [book, setBook] = useState(() => books.find((item) => item.slug === slug) || null)
  const [notice, setNotice] = useState("")

  useEffect(() => {
    if (!authReady) return
    let current = true
    ensureBook(slug, { withSummary: Boolean(user) }).then((next) => {
      if (current) setBook(next)
    })
    return () => {
      current = false
    }
  }, [slug, ensureBook, user, authReady])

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
  const playing = player?.slug === book.slug && player.status === "playing"
  const paused = player?.slug === book.slug && player.status === "paused"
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
      <Cover book={book} lang={lang} size="lg" />
      <h1>{text.title}</h1>
      <p className="byline">
        {t(lang, "by")} {text.author}
      </p>
      {canRead ? (
        <>
          <button type="button" className="listen" onClick={() => togglePlay(book, lang)}>
            <Headphones />
            {playing ? t(lang, "pause") : paused ? t(lang, "resume") : t(lang, "listen")}
          </button>
          {voiceNote && playing ? <p className="voice-note">{t(lang, "voiceNote")}</p> : null}
          {notice ? <p className="voice-note">{notice}</p> : null}
          <div
            className="summary-lock"
            onCopy={blockCopy}
            onCut={blockCopy}
            onContextMenu={blockCopy}
            onDragStart={blockCopy}
          >
            <SummaryBody blocks={text.summary} />
          </div>
        </>
      ) : (
        <section className="summary-gate">
          <p>{t(lang, "needAccountForSummary")}</p>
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
      <Link href={`/book/${book.slug}/buy`} className="buy">
        {owned.includes(book.slug) ? t(lang, "owned") : t(lang, "buy")}
      </Link>
    </article>
  )
}

function Headphones() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 13a8 8 0 0 1 16 0" />
      <path d="M4 13v5a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2zm16 0v5a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2z" />
    </svg>
  )
}
