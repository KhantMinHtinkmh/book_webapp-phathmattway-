"use client"

import { useRef, useState } from "react"
import { applySummaryFormat, SUMMARY_COLORS, SUMMARY_SIZES } from "@/lib/summary"
import { t } from "@/lib/i18n"
import { toUnicode } from "@/lib/myanmar"

export function SummaryEditor({ lang, value, onChange }) {
  const areaRef = useRef(null)
  const [wide, setWide] = useState(false)
  const [palette, setPalette] = useState("")
  const [size, setSize] = useState(14)

  function format(kind, extra) {
    const area = areaRef.current
    const start = area?.selectionStart ?? value.length
    const end = area?.selectionEnd ?? value.length
    const next = applySummaryFormat(value, start, end, kind, extra)
    onChange(next.next)
    requestAnimationFrame(() => {
      if (!area) return
      area.focus()
      area.setSelectionRange(next.start, next.end)
    })
    setPalette("")
  }

  return (
    <div className={`summary-editor${wide ? " is-wide" : ""}`}>
      <div className="summary-toolbar" role="toolbar" aria-label={t(lang, "adminSummary")}>
        <div className="summary-tool-group">
          <select
            aria-label={t(lang, "formatSize")}
            value={size}
            onChange={(event) => {
              const next = Number(event.target.value)
              setSize(next)
              format("size", next)
            }}
          >
            {SUMMARY_SIZES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="summary-tool-group">
          <button type="button" className="is-b" onClick={() => format("bold")} title={t(lang, "formatBold")}>
            B
          </button>
          <button type="button" className="is-i" onClick={() => format("italic")} title={t(lang, "formatItalic")}>
            I
          </button>
          <button type="button" className="is-u" onClick={() => format("underline")} title={t(lang, "formatUnderline")}>
            U
          </button>
          <button type="button" className="is-s" onClick={() => format("strike")} title={t(lang, "formatStrike")}>
            S
          </button>
        </div>
        <div className="summary-tool-group">
          <button type="button" onClick={() => format("left")} title={t(lang, "formatLeft")}>
            <AlignIcon kind="left" />
          </button>
          <button type="button" onClick={() => format("center")} title={t(lang, "formatCenter")}>
            <AlignIcon kind="center" />
          </button>
          <button type="button" onClick={() => format("right")} title={t(lang, "formatRight")}>
            <AlignIcon kind="right" />
          </button>
        </div>
        <div className="summary-tool-group">
          <button type="button" onClick={() => format("ul")} title={t(lang, "formatBullets")}>
            <ListIcon />
          </button>
          <button type="button" onClick={() => format("ol")} title={t(lang, "formatNumbers")}>
            <NumberIcon />
          </button>
        </div>
        <div className="summary-tool-group summary-color-wrap">
          <button type="button" onClick={() => setPalette(palette === "highlight" ? "" : "highlight")} title={t(lang, "formatHighlight")}>
            <HighlightIcon />
          </button>
          <button type="button" onClick={() => setPalette(palette === "color" ? "" : "color")} title={t(lang, "formatColor")}>
            A
          </button>
          {palette ? (
            <div className="summary-palette" role="listbox">
              {SUMMARY_COLORS.map((color) => (
                <button
                  key={`${palette}-${color}`}
                  type="button"
                  className="swatch"
                  style={{ background: color }}
                  aria-label={color}
                  onClick={() => format(palette, color)}
                />
              ))}
            </div>
          ) : null}
        </div>
        <div className="summary-tool-group">
          <button type="button" onClick={() => format("h1")}>
            H1
          </button>
          <button type="button" onClick={() => format("h2")}>
            H2
          </button>
          <button type="button" onClick={() => format("h3")}>
            H3
          </button>
          <button type="button" onClick={() => format("h4")}>
            H4
          </button>
        </div>
        <div className="summary-tool-group">
          <button type="button" onClick={() => setWide((current) => !current)} title={t(lang, "formatWide")}>
            {wide ? "↙" : "↗"}
          </button>
        </div>
      </div>
      <textarea
        ref={areaRef}
        rows={16}
        value={value}
        onChange={(event) => onChange(toUnicode(event.target.value))}
        onPaste={(event) => {
          const pasted = event.clipboardData?.getData("text")
          if (!pasted) return
          event.preventDefault()
          const area = areaRef.current
          const start = area?.selectionStart ?? value.length
          const end = area?.selectionEnd ?? value.length
          onChange(toUnicode(`${value.slice(0, start)}${pasted}${value.slice(end)}`))
        }}
      />
    </div>
  )
}

function AlignIcon({ kind }) {
  const widths = kind === "center" ? [10, 14, 10] : kind === "right" ? [10, 14, 8] : [14, 10, 14]
  const x = kind === "right" ? [6, 2, 8] : kind === "center" ? [3, 1, 3] : [1, 1, 1]
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <rect x={x[0]} y="3" width={widths[0]} height="2" fill="currentColor" />
      <rect x={x[1]} y="7" width={widths[1]} height="2" fill="currentColor" />
      <rect x={x[2]} y="11" width={widths[2]} height="2" fill="currentColor" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <circle cx="3" cy="4" r="1.2" fill="currentColor" />
      <circle cx="3" cy="8" r="1.2" fill="currentColor" />
      <circle cx="3" cy="12" r="1.2" fill="currentColor" />
      <rect x="6" y="3" width="9" height="2" fill="currentColor" />
      <rect x="6" y="7" width="9" height="2" fill="currentColor" />
      <rect x="6" y="11" width="9" height="2" fill="currentColor" />
    </svg>
  )
}

function NumberIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <text x="1" y="12" fontSize="10" fill="currentColor">
        1.
      </text>
      <rect x="8" y="4" width="7" height="2" fill="currentColor" />
      <rect x="8" y="8" width="7" height="2" fill="currentColor" />
      <rect x="8" y="12" width="7" height="2" fill="currentColor" />
    </svg>
  )
}

function HighlightIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <path d="M3 12 9 4l3 3-6 8H3z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 14h8" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
