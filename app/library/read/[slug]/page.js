"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { EpubReader } from "@/components/EpubReader"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function LibraryReadPage() {
  const { slug } = useParams()
  const { lang, books, fullBooks, owned, user, authReady, ready } = useApp()
  const book = books.find((item) => item.slug === slug) || (fullBooks || []).find((item) => item.slug === slug)

  if (!authReady || !ready) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="page empty">
        <h1>{t(lang, "readerNeedPurchase")}</h1>
        <Link href={`/login?next=/library/read/${slug}`}>{t(lang, "logIn")}</Link>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href="/library">{t(lang, "library")}</Link>
      </div>
    )
  }

  if (!owned.includes(book.slug) || !book.hasEpub) {
    return (
      <div className="page empty">
        <h1>{t(lang, "readerNeedPurchase")}</h1>
        <Link href={book.kind === "full" ? `/full-books/${book.slug}` : `/book/${book.slug}`}>{book[lang].title}</Link>
      </div>
    )
  }

  return (
    <div className="reader-wrap">
      <Link href="/library/downloads" className="reader-back">
        ← {t(lang, "library")}
      </Link>
      <EpubReader slug={book.slug} title={book[lang].title} lang={lang} />
    </div>
  )
}
