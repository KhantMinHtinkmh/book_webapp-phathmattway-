"use client"

import Link from "next/link"
import { BookCard } from "@/components/BookCard"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export function booksFromSlugs(books, slugs) {
  return slugs
    .map((slug) => books.find((book) => book.slug === slug))
    .filter(Boolean)
}

export function LibraryList({ title, empty, emptyHint, books, action, hrefFor }) {
  const { lang } = useApp()
  return (
    <div className="page lib-page">
      <header className="lib-head">
        <Link href="/library" aria-label={t(lang, "back")}>
          ←
        </Link>
        <h1>{title}</h1>
      </header>
      {books.length === 0 ? (
        <div className="lib-empty">
          <p>{empty}</p>
          {emptyHint ? <p className="muted">{emptyHint}</p> : null}
          {action}
        </div>
      ) : (
        <div className="shelf-grid">
          {books.map((book) => (
            <BookCard key={book.slug} book={book} href={hrefFor ? hrefFor(book) : undefined} />
          ))}
        </div>
      )}
    </div>
  )
}
