"use client"

import { useEffect, useState } from "react"
import { t } from "@/lib/i18n"
import {
  alreadyInstalled,
  getDeferredPrompt,
  initPwaInstall,
  isIosSafari,
  promptInstall,
  subscribePwa,
} from "@/lib/pwa-install"
import { useApp } from "./Providers"

export function InstallPanel() {
  const { lang } = useApp()
  const [installed, setInstalled] = useState(false)
  const [ios, setIos] = useState(false)
  const [canPrompt, setCanPrompt] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    initPwaInstall()
    setInstalled(alreadyInstalled())
    setIos(isIosSafari())
    setCanPrompt(Boolean(getDeferredPrompt()))
    return subscribePwa(() => {
      setInstalled(alreadyInstalled())
      setCanPrompt(Boolean(getDeferredPrompt()))
    })
  }, [])

  async function install() {
    setBusy(true)
    await promptInstall()
    setInstalled(alreadyInstalled())
    setCanPrompt(Boolean(getDeferredPrompt()))
    setBusy(false)
  }

  return (
    <section className="panel">
      <h2>{t(lang, "installTitle")}</h2>
      {installed ? (
        <p className="muted">{t(lang, "installDone")}</p>
      ) : (
        <>
          <p className="muted">{ios ? t(lang, "installIos") : t(lang, "installBody")}</p>
          {!ios ? (
            <button type="button" className="listen" onClick={install} disabled={busy || !canPrompt}>
              {t(lang, "installAction")}
            </button>
          ) : null}
          {!ios && !canPrompt ? <p className="muted">{t(lang, "installHint")}</p> : null}
        </>
      )}
    </section>
  )
}
