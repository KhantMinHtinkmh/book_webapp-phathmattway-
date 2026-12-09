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

function splitText(value) {
  const text = (value || "").replace(/\r\n/g, "\n").trim()
  if (!text) return []
  return text
    .split(/\n{2,}/)
    .map((part) =>
      part
        .replace(/^#+\s+/gm, "")
        .replace(/\s+\n/g, "\n")
        .trim()
    )
    .filter(Boolean)
}

export function mapCategory(row) {
  return {
    slug: row.slug,
    icon: row.icon || "",
    en: row.name,
    my: row.name,
  }
}

export function mapBook(row, category) {
  const collection = category?.en || ""
  const summary = splitText(row.summary || row.description)
  const myTitle = row.subtitle?.trim() || row.title
  return {
    slug: row.slug,
    category: category?.slug || "",
    minutes: row.read_time || 15,
    price: row.price_mmk || 25000,
    featured: Boolean(row.featured),
    cover: coverFor(row.slug),
    en: {
      title: row.title,
      author: row.author,
      narrator: row.author,
      publisher: "Phat Hmat Tway",
      collection,
      summary,
    },
    my: {
      title: myTitle,
      author: row.author,
      narrator: row.author,
      publisher: "Phat Hmat Tway",
      collection,
      summary,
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
