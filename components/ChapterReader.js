"use client"

import { useEffect, useRef, useState } from "react"
import { t } from "@/lib/i18n"
import { readableChapters } from "@/lib/chapters"
import { SummaryBody } from "./SummaryBody"

export function ChapterReader({ lang, chapters }) {
  const pages = readableChapters(chapters)
  const [index, setIndex] = useState(0)
  const [drag, setDrag] = useState(0)
  const [dragging, setDragging] = useState(false)
  const start = useRef({ x: 0, y: 0, locked: "" })
  const width = useRef(1)
  const stageRef = useRef(null)
  const pageCount = pages.length
  const safeIndex = Math.min(index, Math.max(0, pageCount - 1))

  useEffect(() => {
    setIndex(0)
    setDrag(0)
  }, [pages.length, pages[0]?.plain])

  function go(next) {
    setIndex(Math.max(0, Math.min(pageCount - 1, next)))
    setDrag(0)
    setDragging(false)
  }

  function onPointerDown(event) {
    if (pageCount < 2) return
    start.current = { x: event.clientX, y: event.clientY, locked: "" }
    width.current = stageRef.current?.offsetWidth || 1
    setDragging(true)
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function onPointerMove(event) {
    if (!dragging) return
    const dx = event.clientX - start.current.x
    const dy = event.clientY - start.current.y
    if (!start.current.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      start.current.locked = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
    }
    if (start.current.locked !== "x") return
    event.preventDefault()
    const atStart = safeIndex === 0 && dx > 0
    const atEnd = safeIndex === pageCount - 1 && dx < 0
    setDrag(atStart || atEnd ? dx * 0.28 : dx)
  }

  function onPointerUp() {
    if (!dragging) return
    const threshold = Math.min(88, width.current * 0.22)
    if (start.current.locked === "x") {
      if (drag <= -threshold) go(safeIndex + 1)
      else if (drag >= threshold) go(safeIndex - 1)
      else {
        setDrag(0)
        setDragging(false)
      }
    } else {
      setDrag(0)
      setDragging(false)
    }
    start.current.locked = ""
  }

  if (!pageCount) return null
  const shift = `calc(${-safeIndex * 100}% + ${drag}px)`

  return (
    <section className="chapter-reader" aria-label={t(lang, "adminSummary")}>
      <div className="chapter-head">
        <p className="chapter-kicker">
          {t(lang, "chapter")} {safeIndex + 1}
          {pageCount > 1 ? ` · ${safeIndex + 1} / ${pageCount}` : ""}
        </p>
        {pageCount > 1 ? <p className="muted chapter-hint">{t(lang, "swipeChapters")}</p> : null}
      </div>
      <div
        ref={stageRef}
        className={`chapter-stage${dragging ? " is-drag" : ""}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="chapter-track" style={{ transform: `translate3d(${shift}, 0, 0)` }}>
          {pages.map((item, pageIndex) => (
            <article key={pageIndex} className="chapter-page" aria-hidden={pageIndex !== safeIndex}>
              <h2 className="chapter-title">
                {t(lang, "chapter")} {pageIndex + 1}
              </h2>
              <SummaryBody blocks={item.blocks} />
            </article>
          ))}
        </div>
      </div>
      {pageCount > 1 ? (
        <div className="chapter-nav">
          <button type="button" className="chapter-arrow" disabled={safeIndex === 0} onClick={() => go(safeIndex - 1)}>
            ←
          </button>
          <div className="chapter-dots">
            {pages.map((_, pageIndex) => (
              <button
                key={pageIndex}
                type="button"
                className={pageIndex === safeIndex ? "on" : ""}
                aria-label={`${t(lang, "chapter")} ${pageIndex + 1}`}
                onClick={() => go(pageIndex)}
              />
            ))}
          </div>
          <button
            type="button"
            className="chapter-arrow"
            disabled={safeIndex === pageCount - 1}
            onClick={() => go(safeIndex + 1)}
          >
            →
          </button>
        </div>
      ) : null}
    </section>
  )
}
