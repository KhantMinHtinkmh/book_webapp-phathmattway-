"use client"

import { LibraryList } from "@/components/LibraryList"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function FinishedPage() {
  const { lang, owned, books } = useApp()
  const list = books.filter((book) => owned.includes(book.slug))
  return (
    <LibraryList
      title={t(lang, "finished")}
      empty={t(lang, "emptyFinished")}
      books={list}
    />
  )
}
