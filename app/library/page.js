"use client"

import { books } from "@/lib/books"
import { t } from "@/lib/i18n"
import { BookCard } from "@/components/BookCard"
import { useApp } from "@/components/Providers"

export default function LibraryPage() {
  const { lang, library, owned } = useApp()
  const saved = books.filter((book) => library.includes(book.slug) && !owned.includes(book.slug))
  const purchased = books.filter((book) => owned.includes(book.slug))

  return (
    <div className="page">
      <h1>{t(lang, "library")}</h1>
      {saved.length === 0 && purchased.length === 0 ? (
        <div className="empty">
          <p>{t(lang, "emptyLibrary")}</p>
          <p className="muted">{t(lang, "emptyLibraryHint")}</p>
        </div>
      ) : null}
      {purchased.length > 0 ? (
        <section>
          <h2>{t(lang, "owned")}</h2>
          <div className="shelf-grid">
            {purchased.map((book) => (
              <BookCard key={book.slug} book={book} />
            ))}
          </div>
        </section>
      ) : null}
      {saved.length > 0 ? (
        <section>
          <h2>{t(lang, "savedSection")}</h2>
          <div className="shelf-grid">
            {saved.map((book) => (
              <BookCard key={book.slug} book={book} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
