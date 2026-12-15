import { ensureChapterCount, parseChapters } from "@/lib/chapters"
import { parseSummary } from "@/lib/summary"
import { toUnicode } from "@/lib/myanmar"

const palettes = [
  { from: "#ff8a4c", to: "#8e1d3a", ink: "#fff6ee" },
  { from: "#5b6cff", to: "#1a1a40", ink: "#f3f5ff" },
  { from: "#f2c14e", to: "#7a3e12", ink: "#241508" },
  { from: "#7fd1c2", to: "#143f4f", ink: "#f4fffb" },
  { from: "#e07a9a", to: "#4a1530", ink: "#fff4f8" },
  { from: "#8fd48a", to: "#1d3d24", ink: "#f3fff4" },
]

function coverFor(slug) {
  let hash = 0
  for (const char of slug) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return palettes[hash % palettes.length]
}

export function mapCategory(row) {
  const name = toUnicode(row.name)
  return {
    slug: row.slug,
    icon: row.icon || "",
    en: name,
    my: name,
  }
}

export function mapBook(row, category) {
  const collection = category?.en || ""
  const title = toUnicode(row.title)
  const subtitle = toUnicode(row.subtitle || "")
  const author = toUnicode(row.author)
  const blurb = toUnicode(row.description || "")
  const authorBio = toUnicode(row.author_bio || "")
  const source = row.summary ? parseChapters(row.summary) : ensureChapterCount([], 5)
  const chapters = source.map((chapter) => {
    const parsed = parseSummary(chapter.body)
    return { title: chapter.title, blocks: parsed.blocks, plain: parsed.plain }
  })
  const first = chapters[0] || { blocks: [], plain: "" }
  return {
    id: row.id,
    slug: row.slug,
    category: category?.slug || "",
    minutes: row.read_time || 15,
    price: Number(row.price_mmk) || 0,
    priceKs: Number(row.price_mmk) || 0,
    featured: Boolean(row.featured),
    coverUrl: row.cover_url || "",
    kind: row.kind === "full" ? "full" : "summary",
    hasEpub: Boolean(row.epub_path),
    cover: coverFor(row.slug),
    en: {
      title,
      subtitle,
      author,
      narrator: author,
      publisher: "Phat Hmat Tway",
      collection,
      blurb,
      authorBio,
      summary: first.blocks,
      summaryPlain: chapters.map((chapter) => chapter.plain).filter(Boolean).join("\n\n"),
      chapters,
    },
    my: {
      title,
      subtitle,
      author,
      narrator: author,
      publisher: "Phat Hmat Tway",
      collection,
      blurb,
      authorBio,
      summary: first.blocks,
      summaryPlain: chapters.map((chapter) => chapter.plain).filter(Boolean).join("\n\n"),
      chapters,
    },
  }
}

export function formatPrice(mmk) {
  return `${mmk.toLocaleString("en-US")} MMK`
}

export function shortText(value, words = 4) {
  const parts = String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length <= words) return parts.join(" ")
  return `${parts.slice(0, words).join(" ")}…`
}

export function booksIn(books, slug) {
  return books.filter((book) => book.category === slug)
}

export function bookHref(book) {
  if (book?.kind === "full") return `/full-books/${book.slug}`
  return `/book/${book.slug}`
}
