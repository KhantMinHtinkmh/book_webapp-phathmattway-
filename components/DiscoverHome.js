"use client"

import Link from "next/link"
import { useState } from "react"
import { Cover } from "@/components/Cover"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

const CAT_TONES = [
  ["#c8e38a", "#8fb64a"],
  ["#b9b6f5", "#6f6ad6"],
  ["#f3b7d2", "#d46aa0"],
  ["#c9b6f0", "#7a5ad6"],
  ["#f2d48a", "#d0a24a"],
  ["#9ad7c8", "#4aa89a"],
]

export function DiscoverHome() {
  const { lang, categories, discover, owned, books } = useApp()
  const [quoteIndex, setQuoteIndex] = useState(0)
  const quotes = discover.quotes || []
  const quote = quotes[quoteIndex]
  const catList = categories.slice(0, 8)

  const mustRead = (discover.weeklyNew || []).length
    ? discover.weeklyNew
    : (discover.forYou || []).length
      ? discover.forYou
      : (books || []).filter((book) => book.featured)

  return (
    <div className="discover">
      <section className="desk-hero">
        <p className="eyebrow">Phat Hmat Tway</p>
        <h1>{t(lang, "tagline")}</h1>
        <p>{t(lang, "heroSub")}</p>
      </section>
      <header className="discover-top">
        <h1>{t(lang, "discover")}</h1>
        <div className="discover-tools">
          <Link href="/library" aria-label={t(lang, "library")}>
            <BellIcon />
          </Link>
          <Link href="/search" aria-label={t(lang, "search")}>
            <SearchIcon />
          </Link>
        </div>
      </header>

      <section className="discover-block">
        <div className="discover-head">
          <h2>{t(lang, "ongoingPaths")}</h2>
          <Link href="/paths">{t(lang, "seeAll")}</Link>
        </div>
        <div className="discover-scroll">
          {(discover.paths || []).map((path) => {
            const total = path.books.length
            const done = path.books.filter((book) => owned.includes(book.slug)).length
            return (
              <Link key={path.slug} href={`/path/${path.slug}`} className="path-card">
                <div className="path-card-art" style={{ background: path.accent || "#5b6cff" }}>
                  {path.image_url ? <img src={path.image_url} alt="" /> : null}
                </div>
                <p className="path-progress">
                  {done}/{total || 0} {t(lang, "pathBooks")}
                </p>
                <strong>{path.title}</strong>
                <span>{path.subtitle}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="discover-block discover-mobile-only">
        <h2>{t(lang, "forYou")}</h2>
        <div className="discover-scroll discover-covers">
          {(discover.forYou || []).map((book) => (
            <CoverTile key={book.slug} book={book} lang={lang} />
          ))}
        </div>
      </section>

      <section className="discover-block discover-desk-grid">
        {mustRead.length ? (
          <>
            <h2>{t(lang, "mustRead")}</h2>
            <div className="desk-book-grid">
              {mustRead.map((book) => (
                <CoverTile key={`must-${book.slug}`} book={book} lang={lang} />
              ))}
            </div>
          </>
        ) : null}
        <h2 className={mustRead.length ? "desk-grid-next" : ""}>{t(lang, "bookList")}</h2>
        <div className="desk-book-grid">
          {(books || []).map((book) => (
            <CoverTile key={book.slug} book={book} lang={lang} />
          ))}
        </div>
      </section>

      <section className="discover-block">
        <h2>{t(lang, "categories")}</h2>
        <div className="discover-cats">
          {catList.map((category, index) => {
            const [from, to] = CAT_TONES[index % CAT_TONES.length]
            return (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="discover-cat"
                style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
              >
                <strong>
                  {category.icon ? `${category.icon} ` : ""}
                  {category[lang]}
                </strong>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="discover-block discover-mobile-only">
        <h2>{t(lang, "weeklyNew")}</h2>
        <div className="discover-scroll discover-covers">
          {(discover.weeklyNew || []).map((book) => (
            <CoverTile key={book.slug} book={book} lang={lang} />
          ))}
        </div>
      </section>

      <section className="discover-block">
        <h2>{t(lang, "rankings")}</h2>
        <div className="discover-scroll">
          {(discover.rankings || []).map((ranking) => (
            <article key={ranking.id} className="rank-card">
              <div className="rank-head">
                <i />
                <div>
                  <strong>{ranking.name}</strong>
                  <span>{ranking.subtitle}</span>
                </div>
              </div>
              <ol>
                {ranking.books.slice(0, 5).map((book, index) => (
                  <li key={book.slug}>
                    <Link href={`/book/${book.slug}`}>
                      <em>{index + 1}</em>
                      <Cover book={book} size="md" />
                      <div>
                        <strong>{book[lang].title}</strong>
                        <span>{book[lang].author}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section className="discover-block">
        <div className="discover-head">
          <h2>{t(lang, "collections")}</h2>
          <Link href="/collections">{t(lang, "seeAll")}</Link>
        </div>
        <div className="discover-scroll">
          {(discover.collections || []).map((collection) => (
            <Link key={collection.slug} href={`/collection/${collection.slug}`} className="collection-card">
              <div className="collection-art">
                {collection.image_url ? <img src={collection.image_url} alt="" /> : null}
              </div>
              <p className="collection-count">
                {collection.books.length} {t(lang, "pathBooks")}
              </p>
              <ul>
                {collection.books.slice(0, 3).map((book) => (
                  <li key={book.slug}>
                    <Cover book={book} size="md" />
                    <div>
                      <strong>{book[lang].title}</strong>
                      <span>{book[lang].author}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </Link>
          ))}
        </div>
      </section>

      <section className="discover-block" id="quotes">
        <h2>{t(lang, "quotes")}</h2>
        {quote ? (
          <div className="quote-card">
            <p>{quote.body}</p>
            <span>{quote.attribution || "—"}</span>
            {quotes.length > 1 ? (
              <div className="quote-nav">
                <button type="button" onClick={() => setQuoteIndex((quotes.length + quoteIndex - 1) % quotes.length)} aria-label={t(lang, "back")}>
                  ‹
                </button>
                <button type="button" onClick={() => setQuoteIndex((quoteIndex + 1) % quotes.length)} aria-label={t(lang, "seeAll")}>
                  ›
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  )
}

function CoverTile({ book, lang }) {
  return (
    <Link href={`/book/${book.slug}`} className="cover-tile">
      <Cover book={book} size="lg" />
      <strong>{book[lang].title}</strong>
      <span>{book[lang].author}</span>
      <em>
        {book.minutes} {t(lang, "minutes")}
      </em>
    </Link>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a6 6 0 0 0-6 6v3.2L4 15v1h16v-1l-2-2.8V9a6 6 0 0 0-6-6zm0 18a2.4 2.4 0 0 0 2.4-2.4H9.6A2.4 2.4 0 0 0 12 21z" />
    </svg>
  )
}
function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l5 5" />
    </svg>
  )
}
