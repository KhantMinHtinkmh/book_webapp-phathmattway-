"use client"

import { useEffect, useRef, useState } from "react"
import { fetchPurchasedEpub } from "@/lib/download-book"
import { t } from "@/lib/i18n"

const SIZES = ["100%", "112%", "128%", "148%"]

export function EpubReader({ slug, title, lang }) {
  const hostRef = useRef(null)
  const bookRef = useRef(null)
  const renditionRef = useRef(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [size, setSize] = useState(1)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let cancelled = false
    const node = hostRef.current
    if (!node) return undefined

    async function open() {
      setLoading(true)
      setError("")
      try {
        const buffer = await fetchPurchasedEpub(slug)
        if (cancelled) return
        const { default: ePub } = await import("epubjs")
        const book = ePub(buffer)
        bookRef.current = book
        const rendition = book.renderTo(node, {
          width: "100%",
          height: "100%",
          spread: "none",
          allowScriptedContent: false,
          stylesheet: null,
        })
        renditionRef.current = rendition
        rendition.themes.default({
          body: {
            background: "#f6f1e4 !important",
            color: "#1c1914 !important",
            "font-family": "Literata, Padauk, 'Noto Sans Myanmar', serif !important",
            "line-height": "1.75 !important",
            padding: "4% 7% !important",
            "user-select": "none !important",
            "-webkit-user-select": "none !important",
          },
          p: { "margin-bottom": "0.9em !important" },
          a: { color: "#7a4a12 !important" },
          img: { "max-width": "100% !important", height: "auto !important" },
        })
        rendition.themes.fontSize(SIZES[size] || "112%")
        const saved = window.localStorage.getItem(`phm-read-${slug}`)
        rendition.on("relocated", (location) => {
          const percent = location?.start?.percentage
          if (typeof percent === "number") setProgress(Math.round(percent * 100))
          if (location?.start?.cfi) window.localStorage.setItem(`phm-read-${slug}`, location.start.cfi)
        })
        rendition.on("selected", () => {
          const frame = node.querySelector("iframe")
          frame?.contentWindow?.getSelection?.()?.removeAllRanges?.()
        })
        await rendition.display(saved || undefined)
        if (!cancelled) setLoading(false)
      } catch (next) {
        if (!cancelled) {
          setLoading(false)
          setError(next.status === 403 ? t(lang, "readerNeedPurchase") : t(lang, "readerError"))
        }
      }
    }

    open()
    return () => {
      cancelled = true
      try {
        renditionRef.current?.destroy?.()
        bookRef.current?.destroy?.()
      } catch {
        /* ignore */
      }
      renditionRef.current = null
      bookRef.current = null
    }
  }, [slug, lang])

  useEffect(() => {
    renditionRef.current?.themes.fontSize(SIZES[size] || "112%")
  }, [size])

  useEffect(() => {
    function onKey(event) {
      if (event.key === "ArrowRight") renditionRef.current?.next()
      if (event.key === "ArrowLeft") renditionRef.current?.prev()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function block(event) {
    event.preventDefault()
  }

  return (
    <div
      className="reader-page"
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
    >
      <header className="reader-bar">
        <div className="reader-bar-text">
          <strong>{title}</strong>
          <span>{t(lang, "readerHint")}</span>
        </div>
        <div className="reader-tools">
          <button type="button" onClick={() => setSize((n) => Math.max(0, n - 1))} aria-label="A-">
            A-
          </button>
          <button type="button" onClick={() => setSize((n) => Math.min(SIZES.length - 1, n + 1))} aria-label="A+">
            A+
          </button>
        </div>
      </header>
      <div className="reader-progress" aria-hidden="true">
        <i style={{ width: `${progress}%` }} />
      </div>
      {error ? <p className="reader-error">{error}</p> : null}
      {loading && !error ? <p className="reader-status">{t(lang, "loading")}</p> : null}
      <div className="reader-stage" ref={hostRef} />
      <footer className="reader-nav">
        <button type="button" onClick={() => renditionRef.current?.prev()}>
          {t(lang, "readerPrev")}
        </button>
        <em>{progress}%</em>
        <button type="button" onClick={() => renditionRef.current?.next()}>
          {t(lang, "readerNext")}
        </button>
      </footer>
    </div>
  )
}
