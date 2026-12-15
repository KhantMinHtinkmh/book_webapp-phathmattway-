import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Terms of Service",
  description: "Terms for using Phat Hmat Tway summaries and checkout.",
  path: "/terms",
})

export default function TermsLayout({ children }) {
  return children
}
