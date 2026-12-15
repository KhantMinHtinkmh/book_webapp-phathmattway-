import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }) {
  const { slug } = await params
  return pageMeta({
    title: "Read",
    description: "In-app reading on Phat Hmat Tway.",
    path: `/library/read/${slug}`,
    index: false,
  })
}

export default function ReadLayout({ children }) {
  return children
}
