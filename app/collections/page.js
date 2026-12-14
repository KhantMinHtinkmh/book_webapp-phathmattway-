"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function CollectionsPage() {
  const { lang, discover } = useApp()
  return (
    <div className="page">
      <h1>{t(lang, "collections")}</h1>
      <div className="path-list">
        {(discover.collections || []).map((collection) => (
          <Link key={collection.slug} href={`/collection/${collection.slug}`} className="path-row">
            <div className="path-card-art">
              {collection.image_url ? <img src={collection.image_url} alt="" /> : null}
            </div>
            <div>
              <strong>{collection.title}</strong>
              <span>
                {collection.books.length} {t(lang, "pathBooks")}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
