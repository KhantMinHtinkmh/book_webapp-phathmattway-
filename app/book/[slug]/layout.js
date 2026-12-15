import { JsonLd } from "@/components/JsonLd"
import { loadBook } from "@/lib/catalog"
import { bookJsonLd, bookMeta, pageMeta } from "@/lib/seo"

export async function generateMetadata({ params }) {
  const { slug } = await params
  try {
    const book = await loadBook(slug)
    if (!book) return pageMeta({ title: "Book not found", path: `/book/${slug}`, index: false })
    return bookMeta(book)
  } catch {
    return pageMeta({ title: "Book", path: `/book/${slug}` })
  }
}

export default async function BookLayout({ children, params }) {
  const { slug } = await params
  let data = null
  try {
    const book = await loadBook(slug)
    if (book) data = bookJsonLd(book)
  } catch {
    data = null
  }
  return (
    <>
      <JsonLd data={data} />
      {children}
    </>
  )
}
