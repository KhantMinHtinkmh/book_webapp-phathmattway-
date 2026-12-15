import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Categories",
  description: "Browse bilingual book summaries by category on Phat Hmat Tway.",
  path: "/categories",
})

export default function CategoriesLayout({ children }) {
  return children
}
