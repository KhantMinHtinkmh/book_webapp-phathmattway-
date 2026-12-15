import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Reading paths",
  description: "Ongoing reading paths of bilingual book summaries on Phat Hmat Tway.",
  path: "/paths",
})

export default function PathsLayout({ children }) {
  return children
}
