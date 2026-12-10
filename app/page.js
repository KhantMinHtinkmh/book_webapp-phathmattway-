"use client"

import { booksIn } from "@/lib/books"
import { t } from "@/lib/i18n"
import { HomeBanner } from "@/components/HomeBanner"
import { Rail } from "@/components/BookCard"
import { useApp } from "@/components/Providers"

export default function HomePage() {
  const { lang, books, categories, ready, catalogError } = useApp()
  const weekly = books.filter((book) => book.featured)

  if (!ready) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (catalogError || !books.length) {
    return (
      <div className="page empty">
        <p>{t(lang, "catalogError")}</p>
      </div>
    )
  }

  return (
    <div className="page">
      <HomeBanner />
      <Rail title={t(lang, "weeklyPicks")} books={weekly} />
      <p className="lede">{t(lang, "tagline")}</p>
      {categories.map((category) => (
        <Rail
          key={category.slug}
          title={category[lang]}
          href={`/category/${category.slug}`}
          books={booksIn(books, category.slug).slice(0, 8)}
        />
      ))}
    </div>
  )
}
