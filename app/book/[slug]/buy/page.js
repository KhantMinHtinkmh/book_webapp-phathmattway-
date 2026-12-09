"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { formatPrice, getBook } from "@/lib/books"
import { t } from "@/lib/i18n"
import { Cover } from "@/components/Cover"
import { useApp } from "@/components/Providers"

export default function BuyPage() {
  const { slug } = useParams()
  const book = getBook(slug)
  const { lang, owned, ownBook } = useApp()
  const [currency, setCurrency] = useState("usd")
  const [done, setDone] = useState(false)

  if (!book) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href="/">{t(lang, "backHome")}</Link>
      </div>
    )
  }

  const text = book[lang]
  const already = owned.includes(book.slug) || done

  return (
    <div className="page buy-page">
      <Link href={`/book/${book.slug}`} className="text-back">
        ← {t(lang, "back")}
      </Link>
      <div className="buy-layout">
        <Cover book={book} lang={lang} size="md" />
        <div>
          <p className="eyebrow">{t(lang, "fullBook")}</p>
          <h1>{text.title}</h1>
          <p className="byline">
            {t(lang, "by")} {text.author}
          </p>
          <p className="muted">{t(lang, "summaryStays")}</p>
        </div>
      </div>
      <section className="panel">
        <h2>{t(lang, "format")}</h2>
        <p>{t(lang, "ebook")}</p>
        <p className="muted">
          {book.pages} pp · {book.year}
        </p>
      </section>
      <section className="panel">
        <h2>{t(lang, "price")}</h2>
        <div className="choice-row">
          <button type="button" className={currency === "usd" ? "choice on" : "choice"} onClick={() => setCurrency("usd")}>
            {formatPrice(book.price, "usd")}
          </button>
          <button type="button" className={currency === "mmk" ? "choice on" : "choice"} onClick={() => setCurrency("mmk")}>
            {formatPrice(book.price, "mmk")}
          </button>
        </div>
      </section>
      {already ? (
        <div className="success">
          <h2>{done ? t(lang, "success") : t(lang, "ownedAlready")}</h2>
          <p>{t(lang, "successHint")}</p>
          <Link href={`/book/${book.slug}`}>{t(lang, "openSummary")}</Link>
        </div>
      ) : (
        <button
          type="button"
          className="listen"
          onClick={() => {
            ownBook(book.slug)
            setDone(true)
          }}
        >
          {t(lang, "confirm")} · {formatPrice(book.price, currency)}
        </button>
      )}
    </div>
  )
}
