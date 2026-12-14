"use client"

import { useMemo, useState } from "react"
import { t } from "@/lib/i18n"
import { BookCard } from "@/components/BookCard"
import { useApp } from "@/components/Providers"
import { toUnicode } from "@/lib/myanmar"

export default function SearchPage() {
  const { lang, books, ready } = useApp()
  const [query, setQuery] = useState("")
  const results = useMemo(() => {
    const needle = toUnicode(query).trim().toLowerCase()
    if (!needle) return books
    return books.filter((book) => {
      const haystack = [book.en.title, book.en.author, book.my.title, book.my.author].join(" ").toLowerCase()
      return haystack.includes(needle)
    })
  }, [query, books])

  return (
    <div className="page">
      <h1>{t(lang, "search")}</h1>
      <input
        className="search-input"
        value={query}
        onChange={(event) => setQuery(toUnicode(event.target.value))}
        placeholder={t(lang, "searchPlaceholder")}
        aria-label={t(lang, "search")}
      />
      {!ready ? <p className="muted">{t(lang, "loading")}</p> : null}
      {ready && results.length === 0 ? (
        <p className="muted">{t(lang, "noResults")}</p>
      ) : (
        <div className="shelf-grid">
          {results.map((book) => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      )}
    </div>
  )
}
