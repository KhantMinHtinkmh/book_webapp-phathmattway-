import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Collections",
  description: "Curated collections of bilingual book summaries on Phat Hmat Tway.",
  path: "/collections",
})

export default function CollectionsLayout({ children }) {
  return children
}
