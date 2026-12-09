"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"
import { Cover } from "./Cover"

export function BookCard({ book }) {
  const { lang } = useApp()
  const text = book[lang]
  return (
    <Link href={`/book/${book.slug}`} className="book-card">
      <Cover book={book} lang={lang} />
      <strong>{text.title}</strong>
      <span>
        {text.author} · {book.minutes} {t(lang, "minutes")}
      </span>
    </Link>
  )
}

export function Rail({ title, href, books }) {
  const { lang } = useApp()
  if (!books.length) return null
  return (
    <section className="rail">
      <div className="rail-head">
        <h2>{title}</h2>
        {href ? <Link href={href}>{t(lang, "seeAll")}</Link> : null}
      </div>
      <div className="rail-row">
        {books.map((book) => (
          <BookCard key={book.slug} book={book} />
        ))}
      </div>
    </section>
  )
}
