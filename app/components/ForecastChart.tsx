'use client'

import { useState } from 'react'
import type { ForecastDay } from '@/lib/api'

interface Props {
  currentPrice: number
  currentDate: string
  forecasts: ForecastDay[]
}

export default function ForecastChart({
  currentPrice,
  currentDate,
  forecasts,
}: Props) {

  const [hover, setHover] = useState<number | null>(null)

  const data = [
    {
      date: currentDate,
      price: currentPrice,
      lower: currentPrice,
      upper: currentPrice,
    },
    ...forecasts.map((f) => ({
      date: f.date,
      price: f.forecast,
      lower: f.ci_lower,
      upper: f.ci_upper,
    })),
  ]

  const width = 900
  const height = 350

  const padding = 60

  const minPrice =
    Math.min(...data.map((d) => d.lower)) * 0.995

  const maxPrice =
    Math.max(...data.map((d) => d.upper)) * 1.005

  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2

  const x = (i: number) =>
    padding + (i / (data.length - 1)) * chartWidth

  const y = (price: number) =>
    padding +
    chartHeight -
    ((price - minPrice) / (maxPrice - minPrice)) *
    chartHeight

  const linePath = data
    .map(
      (d, i) =>
        `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(d.price)}`
    )
    .join(' ')

  const areaPath = [
    ...data.map(
      (d, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(d.upper)}`
    ),
    ...[...data]
      .reverse()
      .map((d, i) => {
        const idx = data.length - 1 - i
        return `L ${x(idx)} ${y(d.lower)}`
      }),
    'Z',
  ].join(' ')

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 12,
        border: '1px solid #e5e7eb',
        padding: 20,
      }}
    >
      <h3
        style={{
          marginBottom: 20,
          color: '#111827',
          fontWeight: 600,
        }}
      >
        Prediksi Harga Emas 7 Hari
      </h3>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{
          width: '100%',
          height: 350,
        }}
      >
        <defs>
          <linearGradient
            id="forecastArea"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor="#3b82f6"
              stopOpacity="0.25"
            />
            <stop
              offset="100%"
              stopColor="#3b82f6"
              stopOpacity="0.02"
            />
          </linearGradient>
        </defs>

        {/* Grid */}

        {[0, 1, 2, 3, 4].map((i) => {
          const value =
            minPrice +
            ((maxPrice - minPrice) / 4) * i

          const yy = y(value)

          return (
            <g key={i}>
              <line
                x1={padding}
                y1={yy}
                x2={width - padding}
                y2={yy}
                stroke="#e5e7eb"
              />

              <text
                x={padding - 10}
                y={yy + 4}
                textAnchor="end"
                fontSize="11"
                fill="#6b7280"
              >
                ${value.toFixed(0)}
              </text>
            </g>
          )
        })}

        {/* CI Area */}

        <path
          d={areaPath}
          fill="url(#forecastArea)"
        />

        {/* Line */}

        <path
          d={linePath}
          fill="none"
          stroke="#2563eb"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Points */}

        {data.map((point, i) => (
          <g
            key={i}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <circle
              cx={x(i)}
              cy={y(point.price)}
              r={hover === i ? 7 : 5}
              fill="#2563eb"
              style={{
                transition: 'all .2s',
                cursor: 'pointer',
              }}
            />

            {hover === i && (
              <>
                <rect
                  x={x(i) - 60}
                  y={y(point.price) - 70}
                  width="120"
                  height="50"
                  rx="8"
                  fill="#111827"
                />

                <text
                  x={x(i)}
                  y={y(point.price) - 48}
                  fill="white"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {point.date}
                </text>

                <text
                  x={x(i)}
                  y={y(point.price) - 28}
                  fill="#60a5fa"
                  fontSize="12"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  ${point.price.toFixed(2)}
                </text>
              </>
            )}
          </g>
        ))}

        {/* X Labels */}

        {data.map((d, i) => (
          <text
            key={i}
            x={x(i)}
            y={height - 20}
            textAnchor="middle"
            fontSize="11"
            fill="#6b7280"
          >
            {d.date.slice(5)}
          </text>
        ))}
      </svg>
    </div>
  )
}