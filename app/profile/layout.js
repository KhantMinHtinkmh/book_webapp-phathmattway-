import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Profile",
  description: "Your Phat Hmat Tway account.",
  path: "/profile",
  index: false,
})

export default function ProfileLayout({ children }) {
  return children
}
