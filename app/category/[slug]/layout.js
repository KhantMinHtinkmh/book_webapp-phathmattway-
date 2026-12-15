import { loadCatalog } from "@/lib/catalog"
import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }) {
  const { slug } = await params
  try {
    const { categories } = await loadCatalog()
    const category = (categories || []).find((item) => item.slug === slug)
    if (!category) return pageMeta({ title: "Category not found", path: `/category/${slug}`, index: false })
    return pageMeta({
      title: category.en,
      description: `Book summaries in ${category.en} on Phat Hmat Tway, in English and Burmese.`,
      path: `/category/${slug}`,
    })
  } catch {
    return pageMeta({ title: "Category", path: `/category/${slug}` })
  }
}

export default function CategoryLayout({ children }) {
  return children
}
