"use client"

import Link from "next/link"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function PathsPage() {
  const { lang, discover, owned } = useApp()
  return (
    <div className="page">
      <h1>{t(lang, "ongoingPaths")}</h1>
      <div className="path-list">
        {(discover.paths || []).map((path) => {
          const total = path.books.length
          const done = path.books.filter((book) => owned.includes(book.slug)).length
          return (
            <Link key={path.slug} href={`/path/${path.slug}`} className="path-row">
              <div className="path-card-art" style={{ background: path.accent }}>
                {path.image_url ? <img src={path.image_url} alt="" /> : null}
              </div>
              <div>
                <strong>{path.title}</strong>
                <span>
                  {done}/{total} {t(lang, "pathBooks")}
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
