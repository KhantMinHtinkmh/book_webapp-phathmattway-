"use client"

import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { PaymentModal } from "@/components/PaymentModal"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"
import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { isFeatureBlocked } from "@/lib/maintenance"

export default function BuyPage() {
  const { slug } = useParams()
  const router = useRouter()
  const { lang, books, ensureBook, ready, ownBook, user, owned, maintenance } = useApp()
  const [book, setBook] = useState(() => books.find((item) => item.slug === slug) || null)

  useEffect(() => {
    let current = true
    ensureBook(slug).then((next) => {
      if (current) setBook(next)
    })
    return () => {
      current = false
    }
  }, [slug, ensureBook])

  if (!ready && !book) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="page empty">
        <h1>{t(lang, "notFound")}</h1>
        <Link href="/">{t(lang, "backHome")}</Link>
      </div>
    )
  }

  if (isFeatureBlocked(maintenance, "checkout")) {
    return <MaintenanceScreen lang={lang} featureKey="maintCheckout" />
  }

  return (
    <div className="page buy-page">
      <PaymentModal
        lang={lang}
        book={book}
        user={user}
        purchased={owned.includes(book.slug)}
        onClose={() => router.push(`/book/${book.slug}`)}
        onApproved={async () => {
          ownBook(book.slug)
          return (await ensureBook(book.slug, { withSummary: Boolean(user) })) || book
        }}
      />
    </div>
  )
}
