import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Log in",
  description: "Log in to read summaries on Phat Hmat Tway.",
  path: "/login",
  index: false,
})

export default function LoginLayout({ children }) {
  return children
}
