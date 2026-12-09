"use client"

import Link from "next/link"
import { booksIn } from "@/lib/books"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function CategoriesPage() {
  const { lang, categories, books, ready } = useApp()
  return (
    <div className="page">
      <h1>{t(lang, "categories")}</h1>
      {!ready ? <p className="muted">{t(lang, "loading")}</p> : null}
      <div className="category-grid">
        {categories.map((category) => (
          <Link key={category.slug} href={`/category/${category.slug}`} className="cat">
            <strong>
              {category.icon ? `${category.icon} ` : ""}
              {category[lang]}
            </strong>
            <span>
              {booksIn(books, category.slug).length} {t(lang, "books")}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
