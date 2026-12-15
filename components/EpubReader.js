"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { fetchPurchasedEpub } from "@/lib/download-book"
import { t } from "@/lib/i18n"

const SIZES = ["100%", "112%", "125%", "140%", "160%"]
const THEMES = {
  paper: {
    bg: "#f6f1e4",
    ink: "#1c1914",
    muted: "#7a7266",
    bar: "#fffaf0",
    line: "#e5dcc8",
    accent: "#c4a35a",
  },
  night: {
    bg: "#12121c",
    ink: "#ece8ff",
    muted: "#9a96b3",
    bar: "#1c1c2e",
    line: "rgba(255,255,255,0.08)",
    accent: "#f5c400",
  },
}

function themeCss(theme, size) {
  const skin = THEMES[theme] || THEMES.paper
  return {
    body: {
      background: `${skin.bg} !important`,
      color: `${skin.ink} !important`,
      "font-family": "Literata, Padauk, 'Noto Sans Myanmar', Georgia, serif !important",
      "font-size": `${size} !important`,
      "line-height": "1.7 !important",
      padding: "0.4rem 0.9rem !important",
      "user-select": "none !important",
      "-webkit-user-select": "none !important",
    },
    p: { "margin": "0 0 0.85em !important" },
    a: { color: `${skin.accent} !important` },
    img: { "max-width": "100% !important", height: "auto !important" },
    h1: { "font-size": "1.4em !important", "line-height": "1.3 !important" },
    h2: { "font-size": "1.22em !important" },
  }
}

export function EpubReader({ slug, title, lang, backHref = "/library/downloads" }) {
  const hostRef = useRef(null)
  const bookRef = useRef(null)
  const renditionRef = useRef(null)
  const sizeRef = useRef(1)
  const themeRef = useRef("paper")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [size, setSize] = useState(1)
  const [theme, setTheme] = useState("paper")
  const [progress, setProgress] = useState(0)
  const [toc, setToc] = useState([])
  const [tocOpen, setTocOpen] = useState(false)
  const [chrome, setChrome] = useState(true)
  const [label, setLabel] = useState("")
  const tocRef = useRef([])
  tocRef.current = toc

  sizeRef.current = size
  themeRef.current = theme

  const applyTheme = useCallback(() => {
    const rendition = renditionRef.current
    if (!rendition) return
    rendition.themes.default(themeCss(themeRef.current, SIZES[sizeRef.current] || "112%"))
    rendition.themes.fontSize(SIZES[sizeRef.current] || "112%")
  }, [])

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("phm-reader-theme")
    const savedSize = Number(window.localStorage.getItem("phm-reader-size"))
    if (savedTheme === "night" || savedTheme === "paper") setTheme(savedTheme)
    if (Number.isFinite(savedSize) && savedSize >= 0 && savedSize < SIZES.length) setSize(savedSize)
  }, [])

  useEffect(() => {
    window.localStorage.setItem("phm-reader-theme", theme)
    applyTheme()
  }, [theme, applyTheme])

  useEffect(() => {
    window.localStorage.setItem("phm-reader-size", String(size))
    applyTheme()
  }, [size, applyTheme])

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
        await book.ready
        if (cancelled) return
        const rect = node.getBoundingClientRect()
        const rendition = book.renderTo(node, {
          width: Math.max(320, Math.floor(rect.width || node.clientWidth || 360)),
          height: Math.max(240, Math.floor(rect.height || node.clientHeight || 480)),
          spread: "none",
          flow: "paginated",
          allowScriptedContent: false,
        })
        renditionRef.current = rendition
        applyTheme()

        rendition.hooks.content.register((contents) => {
          const doc = contents.document
          if (!doc) return
          let startX = 0
          doc.addEventListener("click", (event) => {
            const width = doc.documentElement.clientWidth || 1
            const x = event.clientX
            if (x < width * 0.28) rendition.prev()
            else if (x > width * 0.72) rendition.next()
            else setChrome((open) => !open)
          })
          doc.addEventListener(
            "touchstart",
            (event) => {
              startX = event.changedTouches[0]?.clientX || 0
            },
            { passive: true }
          )
          doc.addEventListener(
            "touchend",
            (event) => {
              const x = event.changedTouches[0]?.clientX || 0
              const dx = x - startX
              if (dx > 56) rendition.prev()
              else if (dx < -56) rendition.next()
            },
            { passive: true }
          )
        })

        rendition.on("relocated", (location) => {
          const cfi = location?.start?.cfi
          if (cfi) window.localStorage.setItem(`phm-read-${slug}`, cfi)
          let percent = location?.start?.percentage
          try {
            if (cfi && book.locations?.percentageFromCfi) percent = book.locations.percentageFromCfi(cfi)
          } catch {
            /* keep page percent */
          }
          if (typeof percent === "number") setProgress(Math.max(0, Math.min(100, Math.round(percent * 100))))
          const href = location?.start?.href
          const chapter = flattenToc(tocRef.current).find((item) => href && item.href && href.includes(item.href.split("#")[0]))
          setLabel(chapter?.label || "")
        })

        const nav = await book.loaded.navigation
        if (!cancelled) setToc(Array.isArray(nav?.toc) ? nav.toc : [])
        tocRef.current = Array.isArray(nav?.toc) ? nav.toc : []

        const saved = window.localStorage.getItem(`phm-read-${slug}`)
        try {
          await rendition.display(saved || undefined)
        } catch {
          await rendition.display()
        }
        book.locations.generate(1600).catch(() => {})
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
  }, [slug, lang, applyTheme])

  useEffect(() => {
    const node = hostRef.current
    if (!node || typeof ResizeObserver === "undefined") return undefined
    const observer = new ResizeObserver(() => {
      const rendition = renditionRef.current
      if (!rendition) return
      const width = Math.max(320, Math.floor(node.clientWidth))
      const height = Math.max(240, Math.floor(node.clientHeight))
      try {
        rendition.resize(width, height)
      } catch {
        /* ignore */
      }
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [slug])

  useEffect(() => {
    function onKey(event) {
      if (event.key === "ArrowRight") renditionRef.current?.next()
      if (event.key === "ArrowLeft") renditionRef.current?.prev()
      if (event.key === "Escape") setTocOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function block(event) {
    event.preventDefault()
  }

  const skin = THEMES[theme] || THEMES.paper

  return (
    <div
      className={`reader-page theme-${theme}${chrome ? "" : " is-focus"}`}
      style={{
        "--reader-bg": skin.bg,
        "--reader-ink": skin.ink,
        "--reader-muted": skin.muted,
        "--reader-bar": skin.bar,
        "--reader-line": skin.line,
        "--reader-accent": skin.accent,
      }}
      onCopy={block}
      onCut={block}
      onContextMenu={block}
      onDragStart={block}
    >
      <header className="reader-bar">
        <Link href={backHref} className="reader-icon" aria-label={t(lang, "back")}>
          ←
        </Link>
        <div className="reader-bar-text">
          <strong>{title}</strong>
          <span>{label || t(lang, "readerHint")}</span>
        </div>
        <div className="reader-tools">
          <button type="button" onClick={() => setTocOpen((open) => !open)} aria-label={t(lang, "readerContents")}>
            {t(lang, "contents")}
          </button>
          <button type="button" onClick={() => setTheme((current) => (current === "night" ? "paper" : "night"))}>
            {theme === "night" ? "Aa" : "☾"}
          </button>
          <button type="button" onClick={() => setSize((n) => Math.max(0, n - 1))} aria-label="A-">
            A−
          </button>
          <button type="button" onClick={() => setSize((n) => Math.min(SIZES.length - 1, n + 1))} aria-label="A+">
            A+
          </button>
        </div>
      </header>
      <button
        type="button"
        className="reader-progress"
        aria-label={`${progress}%`}
        onClick={() => setTocOpen(true)}
      >
        <i style={{ width: `${progress}%` }} />
      </button>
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
      {tocOpen ? (
        <div className="reader-toc" role="dialog" aria-label={t(lang, "readerContents")}>
          <div className="reader-toc-card">
            <header>
              <strong>{t(lang, "contents")}</strong>
              <button type="button" onClick={() => setTocOpen(false)}>
                {t(lang, "back")}
              </button>
            </header>
            <ol>
              {flattenToc(toc).map((item) => (
                <li key={item.href + item.label}>
                  <button
                    type="button"
                    onClick={() => {
                      renditionRef.current?.display(item.href)
                      setTocOpen(false)
                    }}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function flattenToc(items, depth = 0) {
  const list = []
  for (const item of items || []) {
    if (item?.label) list.push({ label: `${"— ".repeat(depth)}${item.label}`.trim(), href: item.href, depth })
    if (item?.subitems?.length) list.push(...flattenToc(item.subitems, depth + 1))
  }
  return list
}
