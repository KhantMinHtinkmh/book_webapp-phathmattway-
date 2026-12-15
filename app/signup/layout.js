import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Sign up",
  description: "Create a Phat Hmat Tway account.",
  path: "/signup",
  index: false,
})

export default function SignupLayout({ children }) {
  return children
}
