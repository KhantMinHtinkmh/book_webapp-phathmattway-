"use client"

import { MaintenanceScreen } from "@/components/MaintenanceScreen"
import { useApp } from "@/components/Providers"

export default function MaintenancePreviewPage() {
  const { lang } = useApp()
  return <MaintenanceScreen lang={lang} featureKey="maintApp" />
}
