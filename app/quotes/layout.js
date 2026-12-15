import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Quotes",
  description: "Short lines from books, kept on Phat Hmat Tway.",
  path: "/quotes",
})

export default function QuotesLayout({ children }) {
  return children
}
