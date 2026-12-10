export function Cover({ book, size = "md" }) {
  return (
    <div
      className={`cover cover-${size}`}
      aria-hidden="true"
      style={
        book.coverUrl
          ? undefined
          : {
              background: `linear-gradient(165deg, ${book.cover.from}, ${book.cover.to})`,
            }
      }
    >
      {book.coverUrl ? <img src={book.coverUrl} alt="" /> : <i className="cover-glow" />}
    </div>
  )
}
