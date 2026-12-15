"use client"

import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function QuotesPage() {
  const { lang, discover, ready } = useApp()
  const quotes = discover.quotes || []

  return (
    <div className="page quotes-page">
      <h1>{t(lang, "quotes")}</h1>
      <p className="lede">{t(lang, "quotesHint")}</p>
      {!ready ? <p className="muted">{t(lang, "loading")}</p> : null}
      {ready && !quotes.length ? <p className="muted">{t(lang, "quotesEmpty")}</p> : null}
      <div className="quote-grid">
        {quotes.map((quote) => (
          <article key={quote.id} className="quote-card">
            <p>{quote.body}</p>
            <span>{quote.attribution || "—"}</span>
          </article>
        ))}
      </div>
    </div>
  )
}
