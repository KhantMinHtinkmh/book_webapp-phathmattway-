import { loadCatalog } from "@/lib/catalog"
import { SITE_URL } from "@/lib/seo"

export const revalidate = 3600

function entry(path, { changeFrequency = "weekly", priority = 0.7 } = {}) {
  return {
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }
}

export default async function sitemap() {
  const staticRoutes = [
    entry("/", { changeFrequency: "daily", priority: 1 }),
    entry("/categories", { priority: 0.6 }),
    entry("/full-books", { priority: 0.8 }),
    entry("/collections", { priority: 0.8 }),
    entry("/paths", { priority: 0.8 }),
    entry("/quotes", { priority: 0.6 }),
    entry("/search", { changeFrequency: "weekly", priority: 0.4 }),
    entry("/privacy", { changeFrequency: "yearly", priority: 0.3 }),
    entry("/terms", { changeFrequency: "yearly", priority: 0.3 }),
  ]

  try {
    const { books, fullBooks, categories, discover } = await loadCatalog()
    return [
      ...staticRoutes,
      ...(books || []).map((book) => entry(`/book/${book.slug}`, { changeFrequency: "weekly", priority: 0.9 })),
      ...(fullBooks || []).map((book) => entry(`/full-books/${book.slug}`, { changeFrequency: "weekly", priority: 0.8 })),
      ...(categories || []).map((category) => entry(`/category/${category.slug}`, { priority: 0.6 })),
      ...(discover.collections || []).map((item) => entry(`/collection/${item.slug}`, { priority: 0.6 })),
      ...(discover.paths || []).map((item) => entry(`/path/${item.slug}`, { priority: 0.6 })),
    ]
  } catch {
    return staticRoutes
  }
}
