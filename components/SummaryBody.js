function Inline({ text }) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, index) => {
    const bold = part.match(/^\*\*([^*]+)\*\*$/)
    if (bold) return <strong key={index}>{bold[1]}</strong>
    return <span key={index}>{part}</span>
  })
}

export function SummaryBody({ blocks }) {
  if (!blocks?.length) return null
  return (
    <div className="summary">
      {blocks.map((block, index) => {
        if (block.type === "h2") return <h2 key={index}>{block.text}</h2>
        if (block.type === "h3") return <h3 key={index}>{block.text}</h3>
        if (block.type === "ul") {
          return (
            <ul key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          )
        }
        if (block.type === "ol") {
          return (
            <ol key={index}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline text={item} />
                </li>
              ))}
            </ol>
          )
        }
        return (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        )
      })}
    </div>
  )
}
