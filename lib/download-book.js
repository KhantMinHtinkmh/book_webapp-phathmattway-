export function downloadPurchasedBook(book, lang) {
  if (typeof window === "undefined" || !book) return
  const text = book[lang] || book.en
  const title = text?.title || book.slug
  const author = text?.author || ""
  const body = text?.summaryPlain || ""
  const file = [`Phat Hmat Tway`, title, author, "", body || title].filter((line) => line !== undefined).join("\n")
  const blob = new Blob([file], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `${book.slug}.txt`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function formatKs(mmk) {
  return `Ks ${(Number(mmk) || 0).toLocaleString("en-US")}`
}
