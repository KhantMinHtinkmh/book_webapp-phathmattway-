export function purchasePayload(book, lang) {
  const title = book[lang].title
  const amount = book.price.toLocaleString("en-US")
  return `Phat Hmat Tway\n${title}\n${amount} MMK\nhttps://www.phathmattway.com/book/${book.slug}/buy`
}
