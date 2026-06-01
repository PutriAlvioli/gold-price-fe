'use client'

import { useMemo } from 'react'
import type { ForecastDay } from '@/lib/api'

interface Props {
  currentPrice: number
  currentDate:  string
  forecasts:    ForecastDay[]
  width?:  number
  height?: number
}

const PAD = { top: 24, right: 20, bottom: 40, left: 80 }

export default function ForecastChart({ currentPrice, currentDate, forecasts, width = 800, height = 260 }: Props) {
  const chart = useMemo(() => {
    if (!forecasts.length) return null

    const allDates  = [currentDate, ...forecasts.map(f => f.date)]
    const allPrices = [currentPrice, ...forecasts.map(f => f.forecast)]
    const allLo     = [currentPrice, ...forecasts.map(f => f.ci_lower)]
    const allHi     = [currentPrice, ...forecasts.map(f => f.ci_upper)]

    const n   = allDates.length
    const cW  = width  - PAD.left - PAD.right
    const cH  = height - PAD.top  - PAD.bottom

    const vMin = Math.min(...allLo)  * 0.999
    const vMax = Math.max(...allHi)  * 1.001

    const xS = (i: number) => PAD.left + (i / (n - 1)) * cW
    const yS = (v: number) => PAD.top  + cH - ((v - vMin) / (vMax - vMin)) * cH

    // CI band path
    const hiPath = allHi.map((v, i) => `${i === 0 ? 'M' : 'L'}${xS(i).toFixed(1)},${yS(v).toFixed(1)}`).join(' ')
    const loPath = [...allLo].reverse().map((v, i) => {
      const realIdx = allLo.length - 1 - i
      return `L${xS(realIdx).toFixed(1)},${yS(v).toFixed(1)}`
    }).join(' ')
    const band = hiPath + ' ' + loPath + ' Z'

    // Forecast line
    const line = allPrices.map((v, i) => `${i === 0 ? 'M' : 'L'}${xS(i).toFixed(1)},${yS(v).toFixed(1)}`).join(' ')

    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const v = vMin + (i / 4) * (vMax - vMin)
      return { y: yS(v), label: v >= 1000 ? `$${(v / 1000).toFixed(2)}k` : `$${v.toFixed(0)}` }
    })

    const pts = allPrices.map((v, i) => ({ x: xS(i), y: yS(v), date: allDates[i], price: v }))

    return { band, line, pts, xS, yS, yTicks, allDates }
  }, [currentPrice, currentDate, forecasts, width, height])

  if (!chart) return null

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      <defs>
        <linearGradient id="ciBand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#d4af37" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#d4af37" stopOpacity="0.03" />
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

      {/* Divider: current | forecast */}
      <line
        x1={chart.xS(0).toFixed(1)} y1={PAD.top}
        x2={chart.xS(0).toFixed(1)} y2={height - PAD.bottom}
        stroke="rgba(212,175,55,0.3)" strokeWidth="1" strokeDasharray="4,3"
      />

      {/* CI band */}
      <path d={chart.band} fill="url(#ciBand)" />

      {/* Forecast line */}
      <path d={chart.line} fill="none" stroke="#d4af37" strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0" />

      {/* Points */}
      {chart.pts.slice(1).map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#d4af37" fillOpacity="0.85" />
      ))}

      {/* Current price point */}
      <circle cx={chart.pts[0].x} cy={chart.pts[0].y} r="5" fill="#f0c040" />
      <circle cx={chart.pts[0].x} cy={chart.pts[0].y} r="9" fill="#f0c040" fillOpacity="0.15" />

      {/* X labels */}
      {chart.pts.map((p, i) => (
        <text key={i} x={p.x} y={height - 6} textAnchor="middle"
          fontSize="10" fill={i === 0 ? '#d4af37' : '#5a5a72'}>
          {p.date.slice(5)}
        </text>
      ))}
    </svg>
  )
}
