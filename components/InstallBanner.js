"use client"

import { useEffect, useState } from "react"
import { t } from "@/lib/i18n"
import { useApp } from "./Providers"

const DISMISS_KEY = "phm-install-dismissed"
const WAIT_MS = 14 * 24 * 60 * 60 * 1000

function alreadyInstalled() {
  if (typeof window === "undefined") return true
  if (window.matchMedia("(display-mode: standalone)").matches) return true
  if (window.navigator.standalone) return true
  if (window.PhatHmat) return true
  return false
}

function isIosSafari() {
  const ua = window.navigator.userAgent || ""
  const ios = /iPhone|iPad|iPod/i.test(ua)
  const webkit = /WebKit/i.test(ua)
  const crios = /CriOS|FxiOS|EdgiOS/i.test(ua)
  return ios && webkit && !crios
}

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
  const [deferred, setDeferred] = useState(null)
  const [open, setOpen] = useState(false)
  const [ios, setIos] = useState(false)

  useEffect(() => {
    if (alreadyInstalled() || wasDismissed()) return undefined

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {})
    }

    const onPrompt = (event) => {
      event.preventDefault()
      setDeferred(event)
      setOpen(true)
    }
    window.addEventListener("beforeinstallprompt", onPrompt)

    const timer = window.setTimeout(() => {
      if (alreadyInstalled() || wasDismissed()) return
      if (isIosSafari()) {
        setIos(true)
        setOpen(true)
      }
    }, 1800)

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt)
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
    if (deferred) {
      deferred.prompt()
      await deferred.userChoice
      setDeferred(null)
      dismiss()
      return
    }
    if (ios) return
    dismiss()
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
        {!ios ? (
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
