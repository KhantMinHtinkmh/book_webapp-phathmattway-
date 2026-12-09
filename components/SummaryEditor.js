"use client"

import { useRef } from "react"
import { applySummaryFormat } from "@/lib/summary"
import { t } from "@/lib/i18n"

export function SummaryEditor({ lang, value, onChange }) {
  const areaRef = useRef(null)

  function format(kind) {
    const area = areaRef.current
    const start = area?.selectionStart ?? value.length
    const end = area?.selectionEnd ?? value.length
    const next = applySummaryFormat(value, start, end, kind)
    onChange(next.next)
    requestAnimationFrame(() => {
      if (!area) return
      area.focus()
      area.setSelectionRange(next.start, next.end)
    })
  }

  return (
    <div className="summary-editor">
      <div className="summary-toolbar" role="toolbar" aria-label={t(lang, "adminSummary")}>
        <button type="button" onClick={() => format("h2")}>
          {t(lang, "formatHeading")}
        </button>
        <button type="button" onClick={() => format("h3")}>
          {t(lang, "formatSubheading")}
        </button>
        <button type="button" onClick={() => format("ul")}>
          {t(lang, "formatBullets")}
        </button>
        <button type="button" onClick={() => format("ol")}>
          {t(lang, "formatNumbers")}
        </button>
        <button type="button" onClick={() => format("bold")}>
          {t(lang, "formatBold")}
        </button>
        <button type="button" onClick={() => format("p")}>
          {t(lang, "formatParagraph")}
        </button>
      </div>
      <textarea
        ref={areaRef}
        rows={16}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
