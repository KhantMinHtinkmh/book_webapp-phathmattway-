"use client"

import { t } from "@/lib/i18n"

export function MaintenanceScreen({ lang, featureKey }) {
  return (
    <div className="page empty maint-screen">
      <p className="maint-badge">{t(lang, "maintBadge")}</p>
      <h1>{t(lang, "maintTitle")}</h1>
      <p className="muted">{t(lang, "maintBody")}</p>
      {featureKey ? <p className="maint-feature">{t(lang, featureKey)}</p> : null}
    </div>
  )
}
