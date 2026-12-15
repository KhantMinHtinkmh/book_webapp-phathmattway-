"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { t } from "@/lib/i18n"
import { BookCard } from "@/components/BookCard"
import { useApp } from "@/components/Providers"
import { toUnicode } from "@/lib/myanmar"

export default function SearchPage() {
  return (
    <Suspense>
      <SearchForm />
    </Suspense>
  )
}

function SearchForm() {
  const { lang, books, fullBooks, ready } = useApp()
  const params = useSearchParams()
  const [query, setQuery] = useState(params.get("q") || "")

  useEffect(() => {
    setQuery(params.get("q") || "")
  }, [params])

  const results = useMemo(() => {
    const needle = toUnicode(query).trim().toLowerCase()
    const pool = [...(books || []), ...(fullBooks || [])]
    if (!needle) return pool
    return pool.filter((book) => {
      const haystack = [book.en.title, book.en.author, book.my.title, book.my.author].join(" ").toLowerCase()
      return haystack.includes(needle)
    })
  }, [query, books, fullBooks])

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
        <div className="shelf-grid desk-book-grid">
          {results.map((book) => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      )}
    </div>
  )
}
