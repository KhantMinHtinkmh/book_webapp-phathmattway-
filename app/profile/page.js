"use client"

import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function ProfilePage() {
  const { lang, setLang, library, owned } = useApp()
  return (
    <div className="page">
      <h1>{t(lang, "profile")}</h1>
      <section className="panel">
        <h2>{t(lang, "language")}</h2>
        <div className="choice-row">
          <button type="button" className={lang === "en" ? "choice on" : "choice"} onClick={() => setLang("en")}>
            {t(lang, "english")}
          </button>
          <button type="button" className={lang === "my" ? "choice on" : "choice"} onClick={() => setLang("my")}>
            {t(lang, "burmese")}
          </button>
        </div>
      </section>
      <section className="stats">
        <div>
          <strong>{library.length}</strong>
          <span>{t(lang, "savedSection")}</span>
        </div>
        <div>
          <strong>{owned.length}</strong>
          <span>{t(lang, "owned")}</span>
        </div>
      </section>
      <p className="about">{t(lang, "about")}</p>
    </div>
  )
}
