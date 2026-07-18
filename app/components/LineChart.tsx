'use client'

import { useMemo, useState } from 'react'

interface DataPoint {
  date: string
  close: number
}

interface Props {
  data: DataPoint[]
  width?: number
  height?: number
}

const PAD = {
  top: 20,
  right: 20,
  bottom: 40,
  left: 80
}

export default function LineChart({
  data,
  width = 900,
  height = 350
}: Props) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)

  const chart = useMemo(() => {
    if (data.length < 2) return null

    const cW = width - PAD.left - PAD.right
    const cH = height - PAD.top - PAD.bottom

    const prices = data.map((d) => d.close)

    const vMin = Math.min(...prices) * 0.995
    const vMax = Math.max(...prices) * 1.005

    const xScale = (i: number) =>
      PAD.left + (i / (data.length - 1)) * cW

    const yScale = (v: number) =>
      PAD.top + cH - ((v - vMin) / (vMax - vMin)) * cH

    const points = data.map((d, i) => ({
      x: xScale(i),
      y: yScale(d.close)
    }))

    const linePath = points
      .map(
        (p, i) =>
          `${i === 0 ? 'M' : 'L'}${p.x.toFixed(
            1
          )},${p.y.toFixed(1)}`
      )
      .join(' ')

    const areaPath =
      linePath +
      ` L${points[points.length - 1].x},${PAD.top + cH}` +
      ` L${points[0].x},${PAD.top + cH} Z`

    const yTicks = Array.from({ length: 5 }, (_, i) => {
      const value =
        vMin + ((vMax - vMin) * i) / 4

      return {
        value,
        y: yScale(value)
      }
    })

    const step = Math.max(
      1,
      Math.floor(data.length / 6)
    )

    const xTicks = Array.from(
      { length: 7 },
      (_, i) => {
        const idx = Math.min(
          i * step,
          data.length - 1
        )

        return {
          x: xScale(idx),
          label: data[idx].date.slice(0, 7)
        }
      }
    )

    return {
      prices,
      points,
      linePath,
      areaPath,
      xTicks,
      yTicks,
      last: points[points.length - 1]
    }
  }, [data, width, height])

  if (!chart) {
    return (
      <div
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        Tidak ada data
      </div>
    )
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        cursor: 'crosshair'
      }}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <defs>
        <linearGradient
          id="priceFill"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#2563eb"
            stopOpacity="0.25"
          />
          <stop
            offset="100%"
            stopColor="#2563eb"
            stopOpacity="0"
          />
        </linearGradient>
      </defs>

      {/* Grid */}
      {chart.yTicks.map((tick, i) => (
        <g key={i}>
          <line
            x1={PAD.left}
            y1={tick.y}
            x2={width - PAD.right}
            y2={tick.y}
            stroke="#e5e7eb"
            strokeWidth="1"
          />

          <text
            x={PAD.left - 10}
            y={tick.y + 4}
            textAnchor="end"
            fontSize="11"
            fill="#6b7280"
          >
            $
            {tick.value.toLocaleString(
              undefined,
              {
                maximumFractionDigits: 0
              }
            )}
          </text>
        </g>
      ))}

      {/* Area */}
      <path
        d={chart.areaPath}
        fill="url(#priceFill)"
      />

      {/* Line */}
      <path
        d={chart.linePath}
        fill="none"
        stroke="#2563eb"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Hover Area */}
      {chart.points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="10"
          fill="transparent"
          onMouseEnter={() =>
            setHoverIdx(i)
          }
        />
      ))}

      {/* Last Point */}
      <circle
        cx={chart.last.x}
        cy={chart.last.y}
        r="5"
        fill="#2563eb"
      />

      {/* Hover Tooltip */}
      {hoverIdx !== null && (
        <>
          <line
            x1={chart.points[hoverIdx].x}
            y1={PAD.top}
            x2={chart.points[hoverIdx].x}
            y2={height - PAD.bottom}
            stroke="#94a3b8"
            strokeDasharray="4 4"
          />

          <circle
            cx={chart.points[hoverIdx].x}
            cy={chart.points[hoverIdx].y}
            r="7"
            fill="#2563eb"
            stroke="#ffffff"
            strokeWidth="3"
          />

          <g>
            <rect
              x={chart.points[hoverIdx].x + 10}
              y={chart.points[hoverIdx].y - 60}
              width="130"
              height="45"
              rx="8"
              fill="#2563eb"
            />

            <text
              x={chart.points[hoverIdx].x + 20}
              y={chart.points[hoverIdx].y - 35}
              fill="white"
              fontSize="12"
              fontWeight="bold"
            >
              ${chart.prices[hoverIdx].toLocaleString()}
            </text>

            <text
              x={chart.points[hoverIdx].x + 20}
              y={chart.points[hoverIdx].y - 15}
              fill="white"
              fontSize="10"
            >
              {data[hoverIdx].date}
            </text>
          </g>
        </>
      )}

      {/* X Axis */}
      {chart.xTicks.map((tick, i) => (
        <text
          key={i}
          x={tick.x}
          y={height - 10}
          textAnchor="middle"
          fontSize="11"
          fill="#6b7280"
        >
          {tick.label}
        </text>
      ))}
    </svg>
  )
}