import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Full books",
  description: "Buy complete titles and read them in the Phat Hmat Tway app. Files stay in the app.",
  path: "/full-books",
})

export default function FullBooksLayout({ children }) {
  return children
}
