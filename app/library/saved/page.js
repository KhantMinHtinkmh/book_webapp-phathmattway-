"use client"

import { LibraryList, booksFromSlugs } from "@/components/LibraryList"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function SavedPage() {
  const { lang, library, books } = useApp()
  return (
    <LibraryList
      title={t(lang, "savedSection")}
      empty={t(lang, "emptyLibrary")}
      emptyHint={t(lang, "emptyLibraryHint")}
      books={booksFromSlugs(books, library)}
    />
  )
}
