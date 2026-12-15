"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { fetchPurchasedEpub } from "@/lib/download-book"
import { t } from "@/lib/i18n"

const SIZES = ["100%", "112%", "125%", "140%", "160%"]
const THEMES = {
  paper: {
    bg: "#e8dfd0",
    page: "#f7f1e6",
    ink: "#2b241c",
    muted: "#8a7f70",
    bar: "transparent",
    line: "#ddd3c4",
    accent: "#c4a35a",
    tool: "#fffdf8",
  },
  night: {
    bg: "#12121c",
    page: "#1a1a28",
    ink: "#ece8ff",
    muted: "#9a96b3",
    bar: "transparent",
    line: "rgba(255,255,255,0.08)",
    accent: "#f5c400",
    tool: "#242436",
  },
}

function themeCss(theme, size) {
  const skin = THEMES[theme] || THEMES.paper
  return {
    body: {
      background: `${skin.page} !important`,
      color: `${skin.ink} !important`,
      "font-family": "Literata, Padauk, 'Noto Sans Myanmar', Georgia, serif !important",
      "font-size": `${size} !important`,
      "line-height": "1.72 !important",
      padding: "1.1rem 1.15rem 2.2rem !important",
      "user-select": "none !important",
      "-webkit-user-select": "none !important",
    },
    p: { margin: "0 0 0.9em !important" },
    a: { color: `${skin.accent} !important` },
    img: { "max-width": "100% !important", height: "auto !important" },
    h1: { "font-size": "1.35em !important", "line-height": "1.3 !important", "text-align": "center !important", "margin": "0.2em 0 1em !important" },
    h2: { "font-size": "1.18em !important", "text-align": "center !important" },
  }
}

export function EpubReader({ slug, title, lang, backHref = "/library/downloads" }) {
  const hostRef = useRef(null)
  const bookRef = useRef(null)
  const renditionRef = useRef(null)
  const sizeRef = useRef(1)
  const themeRef = useRef("paper")
  const highlightsRef = useRef([])
  const swipeRef = useRef({ x: 0, moved: false })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [size, setSize] = useState(1)
  const [theme, setTheme] = useState("paper")
  const [progress, setProgress] = useState(0)
  const [page, setPage] = useState(1)
  const [toc, setToc] = useState([])
  const [sheet, setSheet] = useState(null)
  const [chrome, setChrome] = useState(true)
  const [label, setLabel] = useState("")
  const [query, setQuery] = useState("")
  const [hits, setHits] = useState([])
  const [searching, setSearching] = useState(false)
  const [hitIndex, setHitIndex] = useState(0)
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

  function clearHighlights() {
    const rendition = renditionRef.current
    if (!rendition) return
    for (const cfi of highlightsRef.current) {
      try {
        rendition.annotations.remove(cfi, "highlight")
      } catch {
        /* ignore */
      }
    }
    highlightsRef.current = []
  }

  function paintHighlights(list, activeCfi) {
    const rendition = renditionRef.current
    if (!rendition) return
    clearHighlights()
    for (const hit of list.slice(0, 40)) {
      try {
        rendition.annotations.add("highlight", hit.cfi, {}, () => {}, "epub-hl", {
          fill: hit.cfi === activeCfi ? "rgba(245, 196, 0, 0.55)" : "rgba(245, 196, 0, 0.28)",
          "fill-opacity": "1",
          "mix-blend-mode": "multiply",
        })
        highlightsRef.current.push(hit.cfi)
      } catch {
        /* ignore bad cfi */
      }
    }
  }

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
          width: Math.max(280, Math.floor(rect.width || node.clientWidth || 360)),
          height: Math.max(320, Math.floor(rect.height || node.clientHeight || 480)),
          spread: "none",
          flow: "paginated",
          allowScriptedContent: false,
        })
        renditionRef.current = rendition
        applyTheme()

        rendition.hooks.content.register((contents) => {
          const doc = contents.document
          if (!doc) return
          doc.addEventListener("click", (event) => {
            if (swipeRef.current.moved) return
            const width = doc.documentElement.clientWidth || 1
            const x = event.clientX
            if (x < width * 0.22) rendition.prev()
            else if (x > width * 0.78) rendition.next()
            else setChrome((open) => !open)
          })
          doc.addEventListener(
            "touchstart",
            (event) => {
              swipeRef.current = { x: event.changedTouches[0]?.clientX || 0, moved: false }
            },
            { passive: true }
          )
          doc.addEventListener(
            "touchend",
            (event) => {
              const x = event.changedTouches[0]?.clientX || 0
              const dx = x - swipeRef.current.x
              if (Math.abs(dx) > 48) {
                swipeRef.current.moved = true
                if (dx > 0) rendition.prev()
                else rendition.next()
              }
            },
            { passive: true }
          )
        })

        rendition.on("relocated", (location) => {
          const cfi = location?.start?.cfi
          if (cfi) window.localStorage.setItem(`phm-read-${slug}`, cfi)
          let percent = location?.start?.percentage
          let pageNo = location?.start?.displayed?.page || 1
          try {
            if (cfi && book.locations?.percentageFromCfi) percent = book.locations.percentageFromCfi(cfi)
            if (cfi && book.locations?.locationFromCfi) {
              const loc = book.locations.locationFromCfi(cfi)
              if (typeof loc === "number" && loc >= 0) pageNo = loc + 1
            }
          } catch {
            /* keep page percent */
          }
          if (typeof percent === "number") setProgress(Math.max(0, Math.min(100, Math.round(percent * 100))))
          setPage(pageNo)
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
        book.locations.generate(1400).catch(() => {})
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
      clearHighlights()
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
      const width = Math.max(280, Math.floor(node.clientWidth))
      const height = Math.max(320, Math.floor(node.clientHeight))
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
      if (event.key === "Escape") setSheet(null)
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault()
        setSheet("search")
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    const q = query.trim()
    if (sheet !== "search") return undefined
    if (q.length < 2) {
      setHits([])
      setSearching(false)
      clearHighlights()
      return undefined
    }
    let cancelled = false
    setSearching(true)
    const timer = window.setTimeout(async () => {
      try {
        const found = await searchBook(bookRef.current, q)
        if (cancelled) return
        const list = found.slice(0, 80)
        setHits(list)
        setHitIndex(0)
        setSearching(false)
        if (list[0]) {
          await renditionRef.current?.display(list[0].cfi)
          paintHighlights(list, list[0].cfi)
        } else {
          clearHighlights()
        }
      } catch {
        if (!cancelled) {
          setHits([])
          setSearching(false)
        }
      }
    }, 280)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [query, sheet])

  async function goHit(index) {
    if (!hits.length) return
    const next = (index + hits.length) % hits.length
    setHitIndex(next)
    await renditionRef.current?.display(hits[next].cfi)
    paintHighlights(hits, hits[next].cfi)
  }

  function block(event) {
    event.preventDefault()
  }

  const skin = THEMES[theme] || THEMES.paper
  const flatToc = flattenToc(toc)

  return (
    <div
      className={`reader-page theme-${theme}${chrome ? "" : " is-focus"}`}
      style={{
        "--reader-bg": skin.bg,
        "--reader-page": skin.page,
        "--reader-ink": skin.ink,
        "--reader-muted": skin.muted,
        "--reader-bar": skin.bar,
        "--reader-line": skin.line,
        "--reader-accent": skin.accent,
        "--reader-tool": skin.tool,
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
          <span>{label}</span>
        </div>
      </header>
      {error ? <p className="reader-error">{error}</p> : null}
      {loading && !error ? <p className="reader-status">{t(lang, "loading")}</p> : null}
      <div className="reader-paper">
        <div className="reader-stage" ref={hostRef} />
      </div>
      <aside className="reader-rail" aria-label={t(lang, "readerTools")}>
        <button type="button" onClick={() => setSheet("search")} aria-label={t(lang, "search")}>
          ⌕
        </button>
        <button type="button" onClick={() => setSheet("toc")} aria-label={t(lang, "readerContents")}>
          ≡
        </button>
        <button
          type="button"
          onClick={() => setTheme((current) => (current === "night" ? "paper" : "night"))}
          aria-label={t(lang, "readerTheme")}
        >
          {theme === "night" ? "☼" : "☾"}
        </button>
        <button type="button" onClick={() => setSheet("type")} aria-label={t(lang, "readerType")}>
          Aa
        </button>
      </aside>
      <button type="button" className="reader-corner" onClick={() => renditionRef.current?.next()} aria-label={t(lang, "readerNext")}>
        ↗
      </button>
      <footer className="reader-folio">
        <button type="button" className="reader-page-btn" onClick={() => renditionRef.current?.prev()} aria-label={t(lang, "readerPrev")}>
          ‹
        </button>
        <em>
          {t(lang, "readerPage")} {page}
          <span> · {progress}%</span>
        </em>
        <button type="button" className="reader-page-btn" onClick={() => renditionRef.current?.next()} aria-label={t(lang, "readerNext")}>
          ›
        </button>
      </footer>
      {sheet ? (
        <div className="reader-toc" role="dialog" aria-label={sheet}>
          <div className="reader-toc-card">
            <header>
              <strong>
                {sheet === "search" ? t(lang, "search") : sheet === "type" ? t(lang, "readerType") : t(lang, "contents")}
              </strong>
              <button type="button" onClick={() => setSheet(null)}>
                {t(lang, "back")}
              </button>
            </header>
            {sheet === "search" ? (
              <div className="reader-search">
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t(lang, "readerSearchHint")}
                  enterKeyHint="search"
                />
                <p className="reader-search-meta">
                  {searching
                    ? t(lang, "loading")
                    : query.trim().length < 2
                      ? t(lang, "readerSearchHint")
                      : hits.length
                        ? `${hitIndex + 1} / ${hits.length}`
                        : t(lang, "readerNoMatches")}
                </p>
                {hits.length ? (
                  <div className="reader-search-nav">
                    <button type="button" onClick={() => goHit(hitIndex - 1)}>
                      ↑
                    </button>
                    <button type="button" onClick={() => goHit(hitIndex + 1)}>
                      ↓
                    </button>
                  </div>
                ) : null}
                <ol>
                  {hits.map((hit, index) => (
                    <li key={hit.cfi + index}>
                      <button
                        type="button"
                        className={index === hitIndex ? "is-active" : ""}
                        onClick={() => goHit(index)}
                      >
                        {hit.excerpt}
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
            {sheet === "toc" ? (
              <ol>
                {flatToc.map((item) => (
                  <li key={item.href + item.label}>
                    <button
                      type="button"
                      onClick={() => {
                        renditionRef.current?.display(item.href)
                        setSheet(null)
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ol>
            ) : null}
            {sheet === "type" ? (
              <div className="reader-type">
                <button type="button" onClick={() => setSize((n) => Math.max(0, n - 1))}>
                  A−
                </button>
                <em>{SIZES[size]}</em>
                <button type="button" onClick={() => setSize((n) => Math.min(SIZES.length - 1, n + 1))}>
                  A+
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

async function searchBook(book, query) {
  if (!book?.spine) return []
  const q = query.trim()
  if (q.length < 2) return []
  if (typeof book.search === "function") {
    try {
      const found = await book.search(q)
      if (Array.isArray(found) && found.length) return found
    } catch {
      /* fall through to spine scan */
    }
  }
  const items = book.spine.spineItems || book.spine.items || []
  const results = []
  for (const item of items) {
    try {
      await item.load(book.load.bind(book))
      const found = item.find(q) || []
      for (const hit of found) {
        results.push({
          cfi: hit.cfi,
          excerpt: (hit.excerpt || "").replace(/\s+/g, " ").trim(),
        })
      }
      item.unload()
    } catch {
      /* skip chapter */
    }
    if (results.length >= 80) break
  }
  return results
}

function flattenToc(items, depth = 0) {
  const list = []
  for (const item of items || []) {
    if (item?.label) list.push({ label: `${"— ".repeat(depth)}${item.label}`.trim(), href: item.href, depth })
    if (item?.subitems?.length) list.push(...flattenToc(item.subitems, depth + 1))
  }
  return list
}
