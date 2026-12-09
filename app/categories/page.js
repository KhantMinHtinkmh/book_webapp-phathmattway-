"use client"

import Link from "next/link"
import { categories, booksIn } from "@/lib/books"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function CategoriesPage() {
  const { lang } = useApp()
  return (
    <div className="page">
      <h1>{t(lang, "categories")}</h1>
      <div className="category-grid">
        {categories.map((category) => (
          <Link key={category.slug} href={`/category/${category.slug}`} className={`cat cat-${category.slug}`}>
            <strong>{category[lang]}</strong>
            <span>
              {booksIn(category.slug).length} {t(lang, "books")}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
