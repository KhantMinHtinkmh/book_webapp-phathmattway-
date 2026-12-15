"use client"

import Link from "next/link"
import { bookHref, shortText } from "@/lib/books"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"
import { Cover } from "./Cover"

export function BookCard({ book, compact = false, pending = false, href }) {
  const { lang } = useApp()
  const text = book[lang]
  const title = compact ? shortText(text.title, 4) : text.title
  const author = compact ? shortText(text.author, 3) : text.author
  return (
    <Link href={href || bookHref(book)} className={`book-card${compact ? " book-card-compact" : ""}${pending ? " is-pending" : ""}`}>
      {pending ? <span className="pending-chip">{t(lang, "pendingChip")}</span> : null}
      <Cover book={book} lang={lang} />
      <strong>{title}</strong>
      <span>
        {author} · {book.minutes} {t(lang, "minutes")}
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
          <BookCard key={book.slug} book={book} compact />
        ))}
      </div>
    </section>
  )
}
