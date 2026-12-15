import { loadCatalog } from "@/lib/catalog"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }) {
  const { slug } = await params
  try {
    const { discover } = await loadCatalog()
    const collection = (discover.collections || []).find((item) => item.slug === slug)
    if (!collection) return pageMeta({ title: "Collection not found", path: `/collection/${slug}`, index: false })
    return pageMeta({
      title: collection.title,
      description: collection.subtitle || `A collection on Phat Hmat Tway: ${collection.title}.`,
      path: `/collection/${slug}`,
    })
  } catch {
    return pageMeta({ title: "Collection", path: `/collection/${slug}` })
  }
}

export default function CollectionLayout({ children }) {
  return children
}
