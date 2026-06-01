'use client'

import { useState, useCallback } from 'react'
import { api, ForecastResponse } from '@/lib/api'
import ForecastChart from '../components/ForecastChart'

function Spinner() {
  return (
    <div className="animate-spin" style={{
      width: 18, height: 18, borderRadius: '50%',
      border: '2px solid rgba(212,175,55,0.2)',
      borderTopColor: '#d4af37', display: 'inline-block',
    }} />
  )
}

export default function ForecastPage() {
  const [nDays,    setNDays]    = useState(7)
  const [result,   setResult]   = useState<ForecastResponse | null>(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState<string | null>(null)

  const runForecast = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.forecast(nDays)
      setResult(res)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Forecast gagal')
    } finally {
      setLoading(false)
    }
  }, [nDays])

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1100 }}>
      <h1 className="text-gold-gradient" style={{ fontSize: 26, fontWeight: 700, margin: '0 0 6px' }}>
        Forecast Harga Emas
      </h1>
      <p style={{ color: '#5a5a72', fontSize: 14, marginBottom: 32 }}>
        Prediksi harga emas ke depan menggunakan recursive XGBoost dengan bootstrap confidence interval.
      </p>

      {/* Controls */}
      <div className="card" style={{ padding: '20px 24px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
        <div>
          <div style={{ color: '#5a5a72', fontSize: 12, marginBottom: 6 }}>Jumlah Hari</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {[3, 7, 14, 21, 30].map(d => (
              <button
                key={d}
                onClick={() => setNDays(d)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 7,
                  border: `1px solid ${nDays === d ? '#d4af37' : 'rgba(212,175,55,0.2)'}`,
                  background: nDays === d ? 'rgba(212,175,55,0.15)' : 'transparent',
                  color: nDays === d ? '#d4af37' : '#8b8b9a',
                  fontSize: 13,
                  fontWeight: nDays === d ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                }}>
                {d}d
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
          <div>
            <div style={{ color: '#5a5a72', fontSize: 12, marginBottom: 6 }}>Custom</div>
            <input
              type="number"
              className="input-dark"
              value={nDays}
              onChange={e => setNDays(Math.min(30, Math.max(1, Number(e.target.value))))}
              min={1} max={30}
              style={{ width: 80 }}
            />
          </div>
        </div>

        <button
          className="btn-gold"
          onClick={runForecast}
          disabled={loading}
          style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          {loading ? <><Spinner /> Memproses…</> : `◎  Run Forecast (${nDays} hari)`}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="card animate-fade-in" style={{ padding: '14px 18px', marginBottom: 20, borderColor: 'rgba(239,68,68,0.3)', color: '#ef4444', fontSize: 14 }}>
          ✗ {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="animate-fade-in">
          {/* Summary row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 20 }}>
            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ color: '#5a5a72', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Harga Sekarang</div>
              <div style={{ color: '#f0c040', fontSize: 24, fontWeight: 700 }}>${result.current_price.toLocaleString()}</div>
              <div style={{ color: '#5a5a72', fontSize: 12, marginTop: 4 }}>{result.current_date}</div>
            </div>

            {result.forecasts.length > 0 && (() => {
              const last = result.forecasts[result.forecasts.length - 1]
              const pct  = ((last.forecast - result.current_price) / result.current_price) * 100
              const up   = pct >= 0
              return (
                <div className="card" style={{ padding: '18px 20px' }}>
                  <div style={{ color: '#5a5a72', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                    Target Hari-{last.step}
                  </div>
                  <div style={{ color: '#d4af37', fontSize: 24, fontWeight: 700 }}>${last.forecast.toLocaleString()}</div>
                  <div style={{ color: up ? '#22c55e' : '#ef4444', fontSize: 13, marginTop: 4, fontWeight: 600 }}>
                    {up ? '▲' : '▼'} {Math.abs(pct).toFixed(2)}%
                  </div>
                </div>
              )
            })()}

            <div className="card" style={{ padding: '18px 20px' }}>
              <div style={{ color: '#5a5a72', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>CI Range (hari terakhir)</div>
              {result.forecasts.length > 0 && (() => {
                const last = result.forecasts[result.forecasts.length - 1]
                return (
                  <>
                    <div style={{ color: '#5a8a5a', fontSize: 14, fontWeight: 600 }}>${last.ci_lower.toLocaleString()}</div>
                    <div style={{ color: '#5a5a72', fontSize: 12, margin: '2px 0' }}>─</div>
                    <div style={{ color: '#c0a030', fontSize: 14, fontWeight: 600 }}>${last.ci_upper.toLocaleString()}</div>
                  </>
                )
              })()}
            </div>
          </div>

          {/* Chart */}
          <div className="card" style={{ padding: 24, marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: '#f0ede8', marginBottom: 4 }}>
              Grafik Prediksi — {nDays} Hari ke Depan
            </div>
            <div style={{ color: '#5a5a72', fontSize: 12, marginBottom: 16 }}>
              Garis gold = forecast · Area shaded = 90% confidence interval
            </div>
            <div style={{ height: 280 }}>
              <ForecastChart
                currentPrice={result.current_price}
                currentDate={result.current_date}
                forecasts={result.forecasts}
              />
            </div>
          </div>

          {/* Table */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: '#f0ede8', marginBottom: 16 }}>
              Tabel Prediksi Detail
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr>
                    {['Hari','Tanggal','Forecast','CI Lower','CI Upper','Return (%)','Perubahan'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 14px', color: '#5a5a72', fontWeight: 500, borderBottom: '1px solid rgba(212,175,55,0.12)', whiteSpace: 'nowrap' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.forecasts.map((f, i) => {
                    const prev = i === 0 ? result.current_price : result.forecasts[i - 1].forecast
                    const chg  = ((f.forecast - prev) / prev) * 100
                    const up   = chg >= 0
                    return (
                      <tr key={f.step} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}>
                        <td style={{ padding: '10px 14px', color: '#d4af37', fontWeight: 600 }}>#{f.step}</td>
                        <td style={{ padding: '10px 14px', color: '#8b8b9a' }}>{f.date}</td>
                        <td style={{ padding: '10px 14px', color: '#d4af37', fontWeight: 700, fontFamily: 'monospace' }}>
                          ${f.forecast.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '10px 14px', color: '#5a8a5a', fontFamily: 'monospace' }}>
                          ${f.ci_lower.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '10px 14px', color: '#c0a030', fontFamily: 'monospace' }}>
                          ${f.ci_upper.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td style={{ padding: '10px 14px', color: f.pred_ret >= 0 ? '#22c55e' : '#ef4444', fontFamily: 'monospace' }}>
                          {(f.pred_ret * 100).toFixed(4)}%
                        </td>
                        <td style={{ padding: '10px 14px', color: up ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
                          {up ? '▲' : '▼'} {Math.abs(chg).toFixed(2)}%
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!result && !loading && !error && (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 14, opacity: 0.4 }}>◎</div>
          <div style={{ color: '#8b8b9a', fontSize: 15, fontWeight: 500, marginBottom: 8 }}>
            Belum ada hasil forecast
          </div>
          <div style={{ color: '#5a5a72', fontSize: 13, marginBottom: 24 }}>
            Pilih jumlah hari dan klik Run Forecast
          </div>
          <button className="btn-gold" onClick={runForecast} style={{ margin: '0 auto' }}>
            ◎ Run Forecast ({nDays} hari)
          </button>
        </div>
      )}
    </div>
  )
}
