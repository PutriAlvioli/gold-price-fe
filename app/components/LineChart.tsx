'use client'

import { useMemo } from 'react'

interface DataPoint { date: string; close: number }

interface Props {
  data: DataPoint[]
  width?: number
  height?: number
}

const PAD = { top: 20, right: 16, bottom: 36, left: 72 }

export default function LineChart({ data, width = 800, height = 260 }: Props) {
  const chart = useMemo(() => {
    if (data.length < 2) return null

    const cW = width  - PAD.left - PAD.right
    const cH = height - PAD.top  - PAD.bottom

    const prices = data.map(d => d.close)
    const vMin = Math.min(...prices) * 0.999
    const vMax = Math.max(...prices) * 1.001

    const xS = (i: number) => PAD.left + (i / (data.length - 1)) * cW
    const yS = (v: number) => PAD.top  + cH - ((v - vMin) / (vMax - vMin)) * cH

    const pts = data.map((d, i) => ({ x: xS(i), y: yS(d.close) }))
    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    const fill = line
      + ` L${pts[pts.length - 1].x.toFixed(1)},${(PAD.top + cH).toFixed(1)}`
      + ` L${pts[0].x.toFixed(1)},${(PAD.top + cH).toFixed(1)} Z`

    const step  = Math.max(1, Math.floor(data.length / 6))
    const xTicks = Array.from({ length: 7 }, (_, i) => {
      const idx = Math.min(i * step, data.length - 1)
      return { x: xS(idx), label: data[idx].date.slice(0, 7) }
    })

    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const v = vMin + (i / 4) * (vMax - vMin)
      return { y: yS(v), label: v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toFixed(0)}` }
    })

    return { line, fill, xTicks, yTicks, pts, last: pts[pts.length - 1], lastPrice: prices[prices.length - 1] }
  }, [data, width, height])

  if (!chart) return (
    <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5a5a72', fontSize: 14 }}>
      No data
    </div>
  )

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#d4af37" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Grid */}
      {chart.yTicks.map((t, i) => (
        <g key={i}>
          <line x1={PAD.left} y1={t.y} x2={width - PAD.right} y2={t.y}
            stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          <text x={PAD.left - 8} y={t.y + 4} textAnchor="end"
            fontSize="11" fill="#5a5a72" fontFamily="monospace">
            {t.label}
          </text>
        </g>
      ))}

      {/* Area fill */}
      <path d={chart.fill} fill="url(#goldFill)" />

      {/* Line */}
      <path d={chart.line} fill="none" stroke="#d4af37" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />

      {/* Last point dot */}
      <circle cx={chart.last.x} cy={chart.last.y} r="4" fill="#d4af37" />
      <circle cx={chart.last.x} cy={chart.last.y} r="8" fill="#d4af37" fillOpacity="0.15" />

      {/* X ticks */}
      {chart.xTicks.map((t, i) => (
        <text key={i} x={t.x} y={height - 6} textAnchor="middle"
          fontSize="11" fill="#5a5a72">
          {t.label}
        </text>
      ))}
    </svg>
  )
}
