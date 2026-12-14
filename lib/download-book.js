import { supabase } from "@/src/lib/supabase"

export async function downloadPurchasedBook(book, lang, user) {
  if (typeof window === "undefined" || !book) return
  if (user) {
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    if (token) {
      const response = await fetch(`/api/books/epub?slug=${encodeURIComponent(book.slug)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const blob = await response.blob()
        triggerDownload(blob, `${book.slug}.epub`)
        return
      }
    }
  }

  const text = book[lang] || book.en
  const title = text?.title || book.slug
  const author = text?.author || ""
  const body = text?.summaryPlain || ""
  const file = [`Phat Hmat Tway`, title, author, "", body || title].filter((line) => line !== undefined).join("\n")
  const blob = new Blob([file], { type: "text/plain;charset=utf-8" })
  triggerDownload(blob, `${book.slug}.txt`)
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function formatKs(mmk) {
  return `Ks ${(Number(mmk) || 0).toLocaleString("en-US")}`
}
