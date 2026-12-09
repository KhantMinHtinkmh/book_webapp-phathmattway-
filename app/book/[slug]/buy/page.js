"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import QRCode from "qrcode"
import { formatPrice } from "@/lib/books"
import { purchasePayload } from "@/lib/payment"
import { t } from "@/lib/i18n"
import { Cover } from "@/components/Cover"
import { useApp } from "@/components/Providers"

export default function BuyPage() {
  const { slug } = useParams()
  const { lang, books, ensureBook, ready } = useApp()
  const [book, setBook] = useState(() => books.find((item) => item.slug === slug) || null)
  const [qr, setQr] = useState("")

  useEffect(() => {
    let current = true
    ensureBook(slug).then((next) => {
      if (current) setBook(next)
    })
    return () => {
      current = false
    }
  }, [slug, ensureBook])

  useEffect(() => {
    if (!book) return
    let current = true
    QRCode.toDataURL(purchasePayload(book, lang), {
      margin: 1,
      width: 280,
      color: { dark: "#14142c", light: "#ffffff" },
    }).then((url) => {
      if (current) setQr(url)
    })
    return () => {
      current = false
    }
  }, [book, lang])

  if (!ready && !book) {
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
          <p className="price-tag">{formatPrice(book.price)}</p>
          <p className="muted">{t(lang, "summaryStays")}</p>
        </div>
      </div>
      <section className="panel qr-panel">
        <h2>{t(lang, "scanToPay")}</h2>
        <p className="muted">{t(lang, "scanHint")}</p>
        <div className="qr-card">
          {qr ? <img src={qr} alt={t(lang, "scanToPay")} /> : null}
        </div>
      </section>
    </div>
  )
}
