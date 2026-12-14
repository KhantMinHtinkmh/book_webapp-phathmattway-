"use client"

import { t } from "@/lib/i18n"
import { BookCard } from "@/components/BookCard"
import { useApp } from "@/components/Providers"

export default function LibraryPage() {
  const { lang, library, owned, pending, books } = useApp()
  const pendingSlugs = pending.map((item) => item.slug)
  const saved = books.filter(
    (book) => library.includes(book.slug) && !owned.includes(book.slug) && !pendingSlugs.includes(book.slug)
  )
  const purchased = books.filter((book) => owned.includes(book.slug))
  const waiting = pending.map((item) => {
    const found = books.find((book) => book.slug === item.slug)
    if (found) return found
    return {
      slug: item.slug,
      minutes: 0,
      cover: { from: "#3f3f46", to: "#18181b" },
      en: { title: item.title, author: "" },
      my: { title: item.title, author: "" },
    }
  })

  return (
    <div className="page">
      <h1>{t(lang, "library")}</h1>
      {saved.length === 0 && purchased.length === 0 && waiting.length === 0 ? (
        <div className="empty">
          <p>{t(lang, "emptyLibrary")}</p>
          <p className="muted">{t(lang, "emptyLibraryHint")}</p>
        </div>
      ) : null}
      {waiting.length > 0 ? (
        <section>
          <h2>{t(lang, "pendingSection")}</h2>
          <p className="muted">{t(lang, "pendingHint")}</p>
          <div className="shelf-grid">
            {waiting.map((book) => (
              <BookCard key={book.slug} book={book} pending />
            ))}
          </div>
        </section>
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
