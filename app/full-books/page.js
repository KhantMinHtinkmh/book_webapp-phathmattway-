"use client"

import Link from "next/link"
import { BookCard } from "@/components/BookCard"
import { t } from "@/lib/i18n"
import { formatKs } from "@/lib/download-book"
import { useApp } from "@/components/Providers"

export default function FullBooksPage() {
  const { lang, discover, owned, ready } = useApp()
  const list = discover.fullBooks || []

  return (
    <div className="page full-books-page">
      <h1>{t(lang, "fullBooks")}</h1>
      <p className="lede">{t(lang, "fullBooksHint")}</p>
      {!ready ? <p className="muted">{t(lang, "loading")}</p> : null}
      {ready && !list.length ? <p className="muted">{t(lang, "fullBooksEmpty")}</p> : null}
      <div className="shelf-grid">
        {list.map((book) => {
          const mine = owned.includes(book.slug) && book.hasEpub
          return (
            <div key={book.slug} className="full-book-tile">
              <BookCard book={book} href={mine ? `/library/read/${book.slug}` : `/full-books/${book.slug}`} />
              <p className="full-book-meta">
                {mine ? t(lang, "readInApp") : formatKs(book.price ?? book.priceKs)}
              </p>
            </div>
          )
        })}
      </div>
      <p className="muted">
        <Link href="/categories">{t(lang, "categories")}</Link>
      </p>
    </div>
  )
}
