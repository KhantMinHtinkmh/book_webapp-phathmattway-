import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Admin",
  description: "Admin dashboard.",
  path: "/admin",
  index: false,
})

export default function AdminLayout({ children }) {
  return children
}
