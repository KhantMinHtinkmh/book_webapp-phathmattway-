import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Search",
  description: "Search bilingual book summaries on Phat Hmat Tway.",
  path: "/search",
})

export default function SearchLayout({ children }) {
  return children
}
