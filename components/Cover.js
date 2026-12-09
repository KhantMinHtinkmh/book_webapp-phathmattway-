export function Cover({ book, size = "md" }) {
  return (
    <div
      className={`cover cover-${size}`}
      aria-hidden="true"
      style={{
        background: `linear-gradient(165deg, ${book.cover.from}, ${book.cover.to})`,
      }}
    >
      <i className="cover-glow" />
    </div>
  )
}
