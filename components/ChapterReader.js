"use client"

import { useEffect, useRef, useState } from "react"
import { t } from "@/lib/i18n"
import { readableChapters } from "@/lib/chapters"
import { SummaryBody } from "./SummaryBody"

export function ChapterReader({ lang, chapters }) {
  const pages = readableChapters(chapters)
  const pageCount = pages.length
  const [index, setIndex] = useState(0)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const indexRef = useRef(0)
  const offsetRef = useRef(0)
  const countRef = useRef(pageCount)
  const startRef = useRef({ x: 0, y: 0, locked: "", active: false })
  const widthRef = useRef(1)
  const stageRef = useRef(null)
  const safeIndex = Math.min(index, Math.max(0, pageCount - 1))
  indexRef.current = safeIndex
  countRef.current = pageCount

  useEffect(() => {
    setIndex(0)
    indexRef.current = 0
    setOffset(0)
    offsetRef.current = 0
  }, [pageCount, pages[0]?.plain])

  useEffect(() => {
    const node = stageRef.current
    if (!node) return undefined

    function point(event) {
      const touch = event.touches?.[0] || event.changedTouches?.[0]
      return { x: touch?.clientX ?? event.clientX, y: touch?.clientY ?? event.clientY }
    }

    function settle(nextIndex) {
      const last = Math.max(0, countRef.current - 1)
      const clamped = Math.max(0, Math.min(last, nextIndex))
      indexRef.current = clamped
      offsetRef.current = 0
      startRef.current = { x: 0, y: 0, locked: "", active: false }
      setIndex(clamped)
      setOffset(0)
      setDragging(false)
    }

    function fromTouchPointer(event) {
      return event.pointerType === "touch"
    }

    function begin(event) {
      if (fromTouchPointer(event)) return
      if (countRef.current < 2) return
      const p = point(event)
      startRef.current = { x: p.x, y: p.y, locked: "", active: true }
      widthRef.current = node.offsetWidth || 1
      setDragging(true)
    }

    function move(event) {
      if (fromTouchPointer(event)) return
      if (!startRef.current.active || countRef.current < 2) return
      const p = point(event)
      const dx = p.x - startRef.current.x
      const dy = p.y - startRef.current.y
      if (!startRef.current.locked) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
        startRef.current.locked = Math.abs(dx) >= Math.abs(dy) ? "x" : "y"
      }
      if (startRef.current.locked !== "x") return
      event.preventDefault()
      const current = indexRef.current
      const last = countRef.current - 1
      const rubber = (current === 0 && dx > 0) || (current === last && dx < 0)
      const next = rubber ? dx * 0.22 : dx
      offsetRef.current = next
      setOffset(next)
    }

    function end(event) {
      if (event && fromTouchPointer(event)) return
      if (!startRef.current.active) return
      if (startRef.current.locked !== "x") {
        settle(indexRef.current)
        return
      }
      const threshold = Math.min(48, widthRef.current * 0.14)
      const dx = offsetRef.current
      if (dx <= -threshold) settle(indexRef.current + 1)
      else if (dx >= threshold) settle(indexRef.current - 1)
      else settle(indexRef.current)
    }

    node.addEventListener("pointerdown", begin)
    node.addEventListener("pointermove", move)
    node.addEventListener("pointerup", end)
    node.addEventListener("pointercancel", end)
    node.addEventListener("touchstart", begin, { passive: true })
    node.addEventListener("touchmove", move, { passive: false })
    node.addEventListener("touchend", end)
    node.addEventListener("touchcancel", end)
    return () => {
      node.removeEventListener("pointerdown", begin)
      node.removeEventListener("pointermove", move)
      node.removeEventListener("pointerup", end)
      node.removeEventListener("pointercancel", end)
      node.removeEventListener("touchstart", begin)
      node.removeEventListener("touchmove", move)
      node.removeEventListener("touchend", end)
      node.removeEventListener("touchcancel", end)
    }
  }, [])

  if (!pageCount) return null
  const shift = `calc(${-safeIndex * 100}% + ${offset}px)`

  return (
    <section className="chapter-reader" aria-label={t(lang, "adminSummary")}>
      <p className="chapter-kicker">
        {t(lang, "chapter")} {safeIndex + 1}
        {pageCount > 1 ? ` · ${safeIndex + 1} / ${pageCount}` : ""}
      </p>
      <div ref={stageRef} className={`chapter-stage${dragging ? " is-drag" : ""}`}>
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
    </section>
  )
}
