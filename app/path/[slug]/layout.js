import { loadCatalog } from "@/lib/catalog"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }) {
  const { slug } = await params
  try {
    const { discover } = await loadCatalog()
    const path = (discover.paths || []).find((item) => item.slug === slug)
    if (!path) return pageMeta({ title: "Path not found", path: `/path/${slug}`, index: false })
    return pageMeta({
      title: path.title,
      description: path.subtitle || `A reading path on Phat Hmat Tway: ${path.title}.`,
      path: `/path/${slug}`,
    })
  } catch {
    return pageMeta({ title: "Path", path: `/path/${slug}` })
  }
}

export default function PathLayout({ children }) {
  return children
}
