interface Slice {
  source: string
  count: number
  color: string
}

interface Props {
  data: Slice[]
}

export default function DonutChart({ data }: Props) {
  const total = data.reduce((s, d) => s + d.count, 0)
  const r = 52
  const cx = 70
  const cy = 70
  const C = 2 * Math.PI * r
  let offset = 0

  const slices = data.map((d, i) => {
    const pct = d.count / total
    const dash = pct * C
    const o = -offset * C + C * 0.25
    offset += pct
    return (
      <circle
        key={i}
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={d.color}
        strokeWidth="22"
        strokeDasharray={`${dash} ${C - dash}`}
        strokeDashoffset={o}
      />
    )
  })

  return (
    <div className="flex items-center gap-5">
      <svg width={140} height={140}>
        {slices}
        <text x={cx} y={cy - 5} textAnchor="middle" style={{ fontSize: 20, fontWeight: 800, fill: '#1e293b' }}>
          {total}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" style={{ fontSize: 11, fill: '#94a3b8' }}>
          Leads
        </text>
      </svg>
      <div className="space-y-2">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
            <span className="text-gray-600 w-20">{d.source}</span>
            <span className="font-bold text-gray-800">{d.count}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
