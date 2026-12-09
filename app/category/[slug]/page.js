"use client"

import { useParams } from "next/navigation"
import { booksIn } from "@/lib/books"
import { t } from "@/lib/i18n"
import { BookCard } from "@/components/BookCard"
import { useApp } from "@/components/Providers"

export default function CategoryPage() {
  const { slug } = useParams()
  const { lang, categories, books, ready } = useApp()
  const category = categories.find((item) => item.slug === slug)
  const list = booksIn(books, slug)

  if (!ready) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (!category) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
      </div>
    )
  }

  return (
    <div className="page">
      <p className="eyebrow">{t(lang, "categories")}</p>
      <h1>
        {category.icon ? `${category.icon} ` : ""}
        {category[lang]}
      </h1>
      <div className="shelf-grid">
        {list.map((book) => (
          <BookCard key={book.slug} book={book} />
        ))}
      </div>
    </div>
  )
}
