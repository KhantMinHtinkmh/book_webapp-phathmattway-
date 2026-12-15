"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"
import { booksFromSlugs } from "@/components/LibraryList"
import { useApp } from "@/components/Providers"

export default function LibraryPage() {
  const { lang, library, owned, history, books, fullBooks, user } = useApp()
  const titles = [...(books || []), ...(fullBooks || [])]
  const saved = books.filter((book) => library.includes(book.slug))
  const downloads = titles.filter((book) => owned.includes(book.slug) && book.hasEpub)
  const finished = titles.filter((book) => owned.includes(book.slug))
  const recent = booksFromSlugs(books, history)

  return (
    <div className="page lib-page">
      <header className="lib-top">
        <h1>{t(lang, "library")}</h1>
        <Link href="/search" aria-label={t(lang, "search")}>
          <SearchIcon />
        </Link>
      </header>
      <div className="lib-tabs">
        <span className="on">{t(lang, "libSummaries")}</span>
        <span>{t(lang, "quotes")}</span>
      </div>
      <nav className="lib-rows">
        <Link href="/library/saved">
          <BookmarkIcon />
          <span>{t(lang, "savedSection")}</span>
          <em>{saved.length || ""}</em>
          <b>›</b>
        </Link>
        <Link href="/library/downloads">
          <DownIcon />
          <span>{t(lang, "download")}</span>
          <em>{downloads.length || ""}</em>
          <b>›</b>
        </Link>
        <Link href="/library/finished">
          <CheckIcon />
          <span>{t(lang, "finished")}</span>
          <em>{finished.length || ""}</em>
          <b>›</b>
        </Link>
      </nav>
      <section className="lib-history">
        <h2>{t(lang, "history")}</h2>
        {recent.length ? (
          <div className="shelf-grid">
            {recent.slice(0, 8).map((book) => (
              <Link key={book.slug} href={`/book/${book.slug}`} className="lib-hist-item">
                {book[lang].title}
              </Link>
            ))}
          </div>
        ) : (
          <div className="lib-empty">
            <div className="lib-box" aria-hidden="true" />
            <p className="muted">{t(lang, "historyEmpty")}</p>
            {user ? null : (
              <Link href="/login?next=/library" className="gold-btn">
                {t(lang, "logIn")}
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
function BookmarkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4h10v16l-5-3-5 3z" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
function DownIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4v12m0 0-4-4m4 4 4-4M5 20h14" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 12.5l2.5 2.5L16 9" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
