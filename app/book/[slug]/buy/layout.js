import { pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }) {
  const { slug } = await params
  return pageMeta({
    title: "Checkout",
    description: "Pay for a book summary on Phat Hmat Tway.",
    path: `/book/${slug}/buy`,
    index: false,
  })
}

export default function BuyLayout({ children }) {
  return children
}
