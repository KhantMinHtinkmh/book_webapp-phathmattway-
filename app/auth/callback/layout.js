import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Signing in",
  description: "Finishing sign-in.",
  path: "/auth/callback",
  index: false,
})

export default function AuthCallbackLayout({ children }) {
  return children
}
