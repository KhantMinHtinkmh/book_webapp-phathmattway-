"use client"

import Link from "next/link"
import { books, categories, booksIn } from "@/lib/books"
import { t } from "@/lib/i18n"
import { Cover } from "@/components/Cover"
import { Rail } from "@/components/BookCard"
import { useApp } from "@/components/Providers"

export default function HomePage() {
  const { lang } = useApp()
  const featured = books[0]
  const text = featured[lang]

  return (
    <div className="page">
      <p className="eyebrow">{t(lang, "featured")}</p>
      <Link href={`/book/${featured.slug}`} className="feature">
        <Cover book={featured} lang={lang} size="lg" />
        <div>
          <h1>{text.title}</h1>
          <p>
            {t(lang, "by")} {text.author}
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
          books={booksIn(category.slug)}
        />
      ))}
    </div>
  )
}
