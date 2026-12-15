import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Privacy Policy",
  description: "How Phat Hmat Tway handles account, payment, and reading data.",
  path: "/privacy",
})

export default function PrivacyLayout({ children }) {
  return children
}
