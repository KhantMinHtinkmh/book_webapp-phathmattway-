import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  title: "Maintenance",
  description: "Phat Hmat Tway is temporarily unavailable.",
  path: "/maintenance",
  index: false,
})

export default function MaintenanceLayout({ children }) {
  return children
}
