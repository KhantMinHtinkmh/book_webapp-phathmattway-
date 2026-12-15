"use client"

import { LibraryList } from "@/components/LibraryList"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function DownloadsPage() {
  const { lang, owned, books, fullBooks } = useApp()
  const list = [...(fullBooks || []), ...(books || [])].filter((book) => owned.includes(book.slug) && book.hasEpub)
  return (
    <LibraryList
      title={t(lang, "download")}
      empty={t(lang, "emptyDownloads")}
      books={list}
      hrefFor={(book) => `/library/read/${book.slug}`}
    />
  )
}
