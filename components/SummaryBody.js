import { parseInlineParts } from "@/lib/summary"

function InlineNodes({ parts }) {
  return parts.map((part) => {
    if (part.type === "text") return <span key={part.key}>{part.text}</span>
    const kids = <InlineNodes parts={part.children || []} />
    if (part.type === "bold") return <strong key={part.key}>{kids}</strong>
    if (part.type === "italic") return <em key={part.key}>{kids}</em>
    if (part.type === "underline") return <u key={part.key}>{kids}</u>
    if (part.type === "strike") return <s key={part.key}>{kids}</s>
    if (part.type === "color") return <span key={part.key} style={{ color: part.value }}>{kids}</span>
    if (part.type === "highlight") return <mark key={part.key} style={{ background: part.value, color: "inherit" }}>{kids}</mark>
    if (part.type === "size") return <span key={part.key} style={{ fontSize: `${part.value}px` }}>{kids}</span>
    return <span key={part.key}>{kids}</span>
  })
}

function Inline({ text }) {
  const source = String(text || "")
  if (!/(\*\*|~~|\+\+|\{[chs]:)/.test(source)) return source
  return <InlineNodes parts={parseInlineParts(source)} />
}

function aligned(styleAlign) {
  return styleAlign && styleAlign !== "left" ? { textAlign: styleAlign } : undefined
}

export function SummaryBody({ blocks }) {
  if (!blocks?.length) return null
  return (
    <div className="summary">
      {blocks.map((block, index) => {
        const style = aligned(block.align)
        if (block.type === "h1") return <h1 key={index} style={style}><Inline text={block.text} /></h1>
        if (block.type === "h2") return <h2 key={index} style={style}><Inline text={block.text} /></h2>
        if (block.type === "h3") return <h3 key={index} style={style}><Inline text={block.text} /></h3>
        if (block.type === "h4") return <h4 key={index} style={style}><Inline text={block.text} /></h4>
        if (block.type === "ul") {
          return (
            <ul key={index} style={style}>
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
            <ol key={index} style={style}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline text={item} />
                </li>
              ))}
            </ol>
          )
        }
        return (
          <p key={index} style={style}>
            <Inline text={block.text} />
          </p>
        )
      })}
    </div>
  )
}
