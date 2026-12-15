"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { BookCard } from "@/components/BookCard"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function CollectionPage() {
  const { slug } = useParams()
  const { lang, discover, ready } = useApp()
  const collection = (discover.collections || []).find((item) => item.slug === slug)

  if (!ready) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (!collection) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href="/">{t(lang, "backHome")}</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <p className="eyebrow">{t(lang, "collections")}</p>
      <h1>{collection.title}</h1>
      <p className="lede">{collection.subtitle}</p>
      <div className="shelf-grid">
        {collection.books.map((book) => (
          <BookCard key={book.slug} book={book} />
        ))}
      </div>
    </div>
  )
}
