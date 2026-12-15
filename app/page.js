"use client"

import { DiscoverHome } from "@/components/DiscoverHome"
import { t } from "@/lib/i18n"
import { useApp } from "@/components/Providers"

export default function HomePage() {
  const { lang, ready, catalogError } = useApp()

  if (!ready) {
    return (
      <div className="page empty">
        <p className="muted">{t(lang, "loading")}</p>
      </div>
    )
  }

  if (catalogError) {
    return (
      <div className="page empty">
        <p>{t(lang, "catalogError")}</p>
      </div>
    )
  }

  return <DiscoverHome />
}
