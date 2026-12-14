import { toUnicode } from "@/lib/myanmar"

export function chapterLabel(index) {
  return `Chapter ${index + 1}`
}

export function emptyChapter(index) {
  return { title: chapterLabel(index), body: "" }
}

export function parseChapters(raw) {
  const text = String(raw || "").trim()
  if (!text) return [emptyChapter(0)]
  if (text.startsWith("{")) {
    try {
      const data = JSON.parse(text)
      const rows = Array.isArray(data?.chapters) ? data.chapters : Array.isArray(data) ? data : null
      if (rows?.length) {
        return rows.map((row, index) => ({
          title: toUnicode(String(row?.title || chapterLabel(index))),
          body: toUnicode(String(row?.body || "")),
        }))
      }
    } catch {
      /* treat as a single chapter of plain text */
    }
  }
  return [{ title: chapterLabel(0), body: toUnicode(text) }]
}

export function serializeChapters(chapters) {
  const rows = (chapters?.length ? chapters : [emptyChapter(0)]).map((row, index) => ({
    title: toUnicode(String(row?.title || chapterLabel(index))),
    body: toUnicode(String(row?.body || "")),
  }))
  return JSON.stringify({ v: 1, chapters: rows })
}

export function ensureChapterCount(chapters, count) {
  const next = Array.isArray(chapters) && chapters.length ? chapters.slice() : [emptyChapter(0)]
  const target = Math.max(1, Number(count) || next.length)
  while (next.length < target) next.push(emptyChapter(next.length))
  return next
}

export function readableChapters(chapters) {
  const list = Array.isArray(chapters) ? chapters.filter((row) => row?.blocks?.length || String(row?.plain || "").trim()) : []
  return list.length ? list : chapters?.length ? [chapters[0]] : []
}
