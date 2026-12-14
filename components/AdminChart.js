export function AdminChart({ title, points, valueKey, color = "#60a5fa" }) {
  const width = 640
  const height = 220
  const pad = { l: 36, r: 12, t: 16, b: 36 }
  const values = points.map((point) => Number(point[valueKey]) || 0)
  const max = Math.max(1, ...values)
  const innerW = width - pad.l - pad.r
  const innerH = height - pad.t - pad.b
  const barW = points.length ? (innerW / points.length) * 0.62 : 0

  return (
    <section className="admin-chart">
      <h2>{title}</h2>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
        {[0, 0.5, 1].map((tick) => {
          const y = pad.t + innerH * (1 - tick)
          return (
            <g key={tick}>
              <line x1={pad.l} x2={width - pad.r} y1={y} y2={y} stroke="rgba(90,140,255,0.18)" />
              <text x={4} y={y + 4} fill="#8ea0c8" fontSize="11">
                {Math.round(max * tick)}
              </text>
            </g>
          )
        })}
        {points.map((point, index) => {
          const value = values[index]
          const x = pad.l + (innerW / Math.max(points.length, 1)) * index + (innerW / Math.max(points.length, 1) - barW) / 2
          const h = (value / max) * innerH
          const y = pad.t + innerH - h
          const label = String(point.label || "").slice(5)
          return (
            <g key={point.label}>
              <rect x={x} y={y} width={barW} height={Math.max(h, 1)} rx="5" fill={color} />
              <text x={x + barW / 2} y={height - 12} textAnchor="middle" fill="#8ea0c8" fontSize="10">
                {label}
              </text>
            </g>
          )
        })}
      </svg>
    </section>
  )
}
