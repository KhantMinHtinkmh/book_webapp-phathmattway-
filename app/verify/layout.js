import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Verify",
  description: "Payment verification.",
  path: "/verify",
  index: false,
})

export default function VerifyLayout({ children }) {
  return children
}
