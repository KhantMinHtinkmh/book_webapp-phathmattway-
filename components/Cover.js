export function Cover({ book, lang, size = "md" }) {
  const text = book[lang]
  return (
    <div
      className={`cover cover-${size}`}
      style={{
        background: `linear-gradient(165deg, ${book.cover.from}, ${book.cover.to})`,
        color: book.cover.ink,
      }}
    >
      <span>{text.collection}</span>
      <strong>{text.title}</strong>
      <em>{text.author}</em>
    </div>
  )
}
