"use client"

import Link from "next/link"
import { booksIn, shortText } from "@/lib/books"
import { t } from "@/lib/i18n"
import { Cover } from "@/components/Cover"
import { HomeBanner } from "@/components/HomeBanner"
import { Rail } from "@/components/BookCard"
import { useApp } from "@/components/Providers"

export default function HomePage() {
  const { lang, books, categories, ready, catalogError } = useApp()
  const featured = books.find((book) => book.featured) || books[0]
  const text = featured?.[lang]

  if (!ready) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (catalogError || !featured) {
    return (
      <div className="page empty">
        <p>{t(lang, "catalogError")}</p>
      </div>
    )
  }

  return (
    <div className="page">
      <HomeBanner />
      <p className="eyebrow">{t(lang, "featured")}</p>
      <Link href={`/book/${featured.slug}`} className="feature">
        <Cover book={featured} lang={lang} size="lg" />
        <div>
          <h1>{shortText(text.title, 6)}</h1>
          <p>
            {t(lang, "by")} {shortText(text.author, 4)}
          </p>
          <span>
            {featured.minutes} {t(lang, "minutes")}
          </span>
        </div>
      </Link>
      <p className="lede">{t(lang, "tagline")}</p>
      {categories.map((category) => (
        <Rail
          key={category.slug}
          title={category[lang]}
          href={`/category/${category.slug}`}
          books={booksIn(books, category.slug)
            .filter((book) => book.slug !== featured.slug)
            .slice(0, 8)}
        />
      ))}
    </div>
  )
}
