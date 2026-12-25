interface DataPoint {
  month: string
  revenue: number
  target: number
}

interface Props {
  data: DataPoint[]
}

export default function BarChart({ data }: Props) {
  const maxVal = Math.max(...data.map((d) => Math.max(d.revenue, d.target)))
  const H = 160
  const W_BAR = 18
  const GAP = 4
  const GROUP = W_BAR * 2 + GAP + 10

  return (
    <div className="overflow-x-auto">
      <svg width={data.length * GROUP + 8} height={H + 24} style={{ display: 'block' }}>
        {data.map((d, i) => {
          const x = i * GROUP + 4
          const rH = (d.revenue / maxVal) * H
          const tH = (d.target / maxVal) * H
          return (
            <g key={i}>
              <rect x={x} y={H - rH} width={W_BAR} height={rH} rx="3" fill="#3b82f6" opacity="0.85" />
              <rect x={x + W_BAR + 2} y={H - tH} width={W_BAR} height={tH} rx="3" fill="#e2e8f0" />
              <text x={x + W_BAR} y={H + 16} textAnchor="middle" style={{ fontSize: 10, fill: '#94a3b8' }}>
                {d.month}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
