export function parseSummary(raw) {
  const text = String(raw || "").replace(/\r\n/g, "\n").trim()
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

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/)
    if (heading) {
      flushList()
      blocks.push({ type: heading[1].length >= 3 ? "h3" : "h2", text: heading[2].trim() })
      continue
    }

    const bullet = trimmed.match(/^[-*•]\s+(.+)$/)
    if (bullet) {
      if (!list || list.type !== "ul") {
        flushList()
        list = { type: "ul", items: [] }
      }
      list.items.push(bullet[1].trim())
      continue
    }

    const numbered = trimmed.match(/^\d+[.)]\s+(.+)$/)
    if (numbered) {
      if (!list || list.type !== "ol") {
        flushList()
        list = { type: "ol", items: [] }
      }
      list.items.push(numbered[1].trim())
      continue
    }

    flushList()
    const last = blocks[blocks.length - 1]
    if (last?.type === "p") last.text += `\n${trimmed}`
    else blocks.push({ type: "p", text: trimmed })
  }
  flushList()

  const plain = blocks
    .map((block) => (block.items ? block.items.join(". ") : block.text))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()

  return { blocks, plain }
}

export function applySummaryFormat(value, start, end, kind) {
  const source = String(value || "")
  const from = Math.max(0, Math.min(start, end))
  const to = Math.max(start, end)
  const selected = source.slice(from, to)
  const lineStart = source.lastIndexOf("\n", Math.max(0, from - 1)) + 1
  const after = source.indexOf("\n", to)
  const lineEnd = after === -1 ? source.length : after
  const lines = source.slice(lineStart, lineEnd)
  const prefix = {
    h2: "## ",
    h3: "### ",
    ul: "- ",
    ol: "1. ",
  }

  if (kind === "bold") {
    const inner = selected || "text"
    const next = `${source.slice(0, from)}**${inner}**${source.slice(to)}`
    const cursor = from + 2
    return { next, start: cursor, end: cursor + inner.length }
  }

  const formatted = lines
    .split("\n")
    .map((line, index) => {
      const bare = line.replace(/^(#{1,3}\s+|[-*•]\s+|\d+[.)]\s+)/, "")
      if (kind === "p") return bare
      if (kind === "ol") return `${index + 1}. ${bare || "item"}`
      return `${prefix[kind] || ""}${bare || (kind === "ul" ? "item" : "heading")}`
    })
    .join("\n")

  const next = `${source.slice(0, lineStart)}${formatted}${source.slice(lineEnd)}`
  return { next, start: lineStart, end: lineStart + formatted.length }
}
