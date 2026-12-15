import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Library",
  description: "Your saved books and downloads.",
  path: "/library",
  index: false,
})

export default function LibraryLayout({ children }) {
  return children
}
