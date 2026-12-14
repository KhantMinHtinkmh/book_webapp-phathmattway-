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

const DISMISS_KEY = "phm-install-dismissed"
const WAIT_MS = 14 * 24 * 60 * 60 * 1000

function wasDismissed() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY)
    if (!raw) return false
    const at = Number(raw)
    if (!Number.isFinite(at)) return false
    return Date.now() - at < WAIT_MS
  } catch {
    return false
  }
}

export function InstallBanner() {
  const { lang } = useApp()
  const [open, setOpen] = useState(false)
  const [ios, setIos] = useState(false)
  const [canPrompt, setCanPrompt] = useState(false)

  useEffect(() => {
    initPwaInstall()
    if (alreadyInstalled()) return undefined
    setIos(isIosSafari())
    setCanPrompt(Boolean(getDeferredPrompt()))
    const stop = subscribePwa(() => {
      setCanPrompt(true)
      if (!wasDismissed() && !alreadyInstalled()) setOpen(true)
    })
    const timer = window.setTimeout(() => {
      if (alreadyInstalled() || wasDismissed()) return
      if (isIosSafari()) setOpen(true)
    }, 1800)
    return () => {
      stop()
      window.clearTimeout(timer)
    }
  }, [])

  function dismiss() {
    setOpen(false)
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()))
    } catch {
      /* ignore */
    }
  }

  async function install() {
    const result = await promptInstall()
    if (result !== "unavailable") dismiss()
  }

  if (!open) return null

  return (
    <div className="install-banner" role="dialog" aria-label={t(lang, "installTitle")}>
      <img src="/icons/icon-192.png" alt="" width="40" height="40" />
      <div>
        <strong>{t(lang, "installTitle")}</strong>
        <p>{ios ? t(lang, "installIos") : t(lang, "installBody")}</p>
      </div>
      <div className="install-actions">
        {!ios && canPrompt ? (
          <button type="button" className="install-go" onClick={install}>
            {t(lang, "installAction")}
          </button>
        ) : null}
        <button type="button" className="install-later" onClick={dismiss}>
          {t(lang, "installLater")}
        </button>
      </div>
    </div>
  )
}
