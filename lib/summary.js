import { toUnicode } from "@/lib/myanmar"

const COLOR_RE = /^\{c:(#[0-9a-fA-F]{3,8})\}([\s\S]*?)\{\/c\}/
const HIGHLIGHT_RE = /^\{h:(#[0-9a-fA-F]{3,8})\}([\s\S]*?)\{\/h\}/
const SIZE_RE = /^\{s:(\d{1,2})\}([\s\S]*?)\{\/s\}/
const BOLD_RE = /^\*\*([^*]+)\*\*/
const ITALIC_RE = /^\*([^*]+)\*/
const UNDER_RE = /^\+\+(.+?)\+\+/
const STRIKE_RE = /^~~(.+?)~~/

export const SUMMARY_COLORS = ["#ec4899", "#f97316", "#92400e", "#111111", "#f9a8d4", "#7c3aed", "#22c55e", "#3b82f6"]
export const SUMMARY_SIZES = [12, 14, 16, 18, 24]

export function parseSummary(raw) {
  const text = toUnicode(String(raw || "").replace(/\r\n/g, "\n")).trim()
  if (!text) return { blocks: [], plain: "" }

  const blocks = []
  let list = null

  function flushList() {
    if (!list) return
    blocks.push(list)
    list = null
  }

  for (const line of text.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) {
      flushList()
      continue
    }

    const aligned = trimmed.match(/^\[([lcr])\]\s*(.*)$/)
    const align = aligned ? (aligned[1] === "c" ? "center" : aligned[1] === "r" ? "right" : "left") : undefined
    const body = aligned ? aligned[2] : trimmed

    const heading = body.match(/^(#{1,4})\s+(.+)$/)
    if (heading) {
      flushList()
      blocks.push({ type: `h${heading[1].length}`, text: heading[2].trim(), align })
      continue
    }

    const bullet = body.match(/^[-*•]\s+(.+)$/)
    if (bullet) {
      if (!list || list.type !== "ul") {
        flushList()
        list = { type: "ul", items: [], align }
      }
      list.items.push(bullet[1].trim())
      continue
    }

    const numbered = body.match(/^\d+[.)]\s+(.+)$/)
    if (numbered) {
      if (!list || list.type !== "ol") {
        flushList()
        list = { type: "ol", items: [], align }
      }
      list.items.push(numbered[1].trim())
      continue
    }

    flushList()
    const last = blocks[blocks.length - 1]
    if (last?.type === "p" && last.align === align) last.text += `\n${body}`
    else blocks.push({ type: "p", text: body, align })
  }
  flushList()

  const plain = blocks
    .map((block) => (block.items ? block.items.join(". ") : block.text))
    .join(" ")
    .replace(/\{[chs]:[^}]+\}|\{\/[chs]\}|\*\*|\+\+|~~|\*/g, "")
    .replace(/\s+/g, " ")
    .trim()

  return { blocks, plain }
}

export function parseInlineParts(text) {
  const source = String(text || "")
  const parts = []
  let rest = source
  let key = 0

  while (rest) {
    const color = rest.match(COLOR_RE)
    const highlight = rest.match(HIGHLIGHT_RE)
    const size = rest.match(SIZE_RE)
    const bold = rest.match(BOLD_RE)
    const italic = rest.match(ITALIC_RE)
    const under = rest.match(UNDER_RE)
    const strike = rest.match(STRIKE_RE)

    const candidates = [
      color && { len: color[0].length, node: { type: "color", value: color[1], children: parseInlineParts(color[2]), key: key++ } },
      highlight && { len: highlight[0].length, node: { type: "highlight", value: highlight[1], children: parseInlineParts(highlight[2]), key: key++ } },
      size && { len: size[0].length, node: { type: "size", value: Number(size[1]), children: parseInlineParts(size[2]), key: key++ } },
      bold && { len: bold[0].length, node: { type: "bold", children: parseInlineParts(bold[1]), key: key++ } },
      italic && { len: italic[0].length, node: { type: "italic", children: parseInlineParts(italic[1]), key: key++ } },
      under && { len: under[0].length, node: { type: "underline", children: parseInlineParts(under[1]), key: key++ } },
      strike && { len: strike[0].length, node: { type: "strike", children: parseInlineParts(strike[1]), key: key++ } },
    ].filter(Boolean)

    if (!candidates.length) {
      const nextSpecial = rest.search(/(\*\*|\*[^*]|\+\+|~~|\{[chs]:)/)
      if (nextSpecial <= 0) {
        parts.push({ type: "text", text: rest, key: key++ })
        break
      }
      if (nextSpecial > 0) {
        parts.push({ type: "text", text: rest.slice(0, nextSpecial), key: key++ })
        rest = rest.slice(nextSpecial)
        continue
      }
    }

    const pick = candidates[0]
    parts.push(pick.node)
    rest = rest.slice(pick.len)
  }

  return parts
}

function wrapSelection(source, from, to, open, close, fallback) {
  const inner = source.slice(from, to) || fallback
  const next = `${source.slice(0, from)}${open}${inner}${close}${source.slice(to)}`
  return { next, start: from + open.length, end: from + open.length + inner.length }
}

export function applySummaryFormat(value, start, end, kind, extra) {
  const source = String(value || "")
  const from = Math.max(0, Math.min(start, end))
  const to = Math.max(start, end)
  const selected = source.slice(from, to)
  const lineStart = source.lastIndexOf("\n", Math.max(0, from - 1)) + 1
  const after = source.indexOf("\n", to)
  const lineEnd = after === -1 ? source.length : after
  const lines = source.slice(lineStart, lineEnd)

  if (kind === "bold") return wrapSelection(source, from, to, "**", "**", "text")
  if (kind === "italic") return wrapSelection(source, from, to, "*", "*", "text")
  if (kind === "underline") return wrapSelection(source, from, to, "++", "++", "text")
  if (kind === "strike") return wrapSelection(source, from, to, "~~", "~~", "text")
  if (kind === "color") return wrapSelection(source, from, to, `{c:${extra}}`, "{/c}", "text")
  if (kind === "highlight") return wrapSelection(source, from, to, `{h:${extra}}`, "{/h}", "text")
  if (kind === "size") return wrapSelection(source, from, to, `{s:${extra}}`, "{/s}", selected || "text")

  const headingPrefix = { h1: "# ", h2: "## ", h3: "### ", h4: "#### " }
  const alignPrefix = { left: "[l] ", center: "[c] ", right: "[r] " }

  const formatted = lines
    .split("\n")
    .map((line, index) => {
      const align = (line.match(/^\[([lcr])\]\s*/) || [])[1]
      const withoutAlign = line.replace(/^\[(?:l|c|r)\]\s*/, "")
      const bare = withoutAlign.replace(/^(#{1,4}\s+|[-*•]\s+|\d+[.)]\s+)/, "")
      const keepAlign = align ? `[${align}] ` : ""
      if (kind === "p") return `${keepAlign}${bare}`
      if (kind === "left" || kind === "center" || kind === "right") {
        const rest = withoutAlign
        if (kind === "left") return rest
        return `${alignPrefix[kind]}${rest}`
      }
      if (kind === "ol") return `${keepAlign}${index + 1}. ${bare || "item"}`
      if (kind === "ul") return `${keepAlign}- ${bare || "item"}`
      if (headingPrefix[kind]) return `${keepAlign}${headingPrefix[kind]}${bare || "heading"}`
      return line
    })
    .join("\n")

  const next = `${source.slice(0, lineStart)}${formatted}${source.slice(lineEnd)}`
  return { next, start: lineStart, end: lineStart + formatted.length }
}
