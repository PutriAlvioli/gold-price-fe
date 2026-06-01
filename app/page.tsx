'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, HealthResponse, DataSummary, OHLCRow, ForecastResponse } from '@/lib/api'
import LineChart from './components/LineChart'
import ForecastChart from './components/ForecastChart'
import Link from 'next/link'

// ── small helpers ──────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="animate-spin" style={{
      width: 18, height: 18, borderRadius: '50%',
      border: '2px solid rgba(212,175,55,0.2)',
      borderTopColor: '#d4af37',
    }} />
  )
}

function MetricCard({ label, value, sub, color = '#d4af37' }: {
  label: string; value: string; sub?: string; color?: string
}) {
  return (
    <div className="card card-hover animate-fade-in" style={{ padding: '20px 22px' }}>
      <div style={{ color: '#5a5a72', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {label}
      </div>
      <div style={{ color, fontSize: 26, fontWeight: 700, lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ color: '#5a5a72', fontSize: 12, marginTop: 6 }}>{sub}</div>}
    </div>
  )
}

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span style={{
      display: 'inline-block', width: 8, height: 8, borderRadius: '50%',
      background: ok ? '#22c55e' : '#ef4444',
      boxShadow: ok ? '0 0 6px #22c55e' : '0 0 6px #ef4444',
    }} className="animate-pulse-dot" />
  )
}

// ── Page ───────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [health,   setHealth]   = useState<HealthResponse | null>(null)
  const [summary,  setSummary]  = useState<DataSummary   | null>(null)
  const [ohlc,     setOhlc]     = useState<OHLCRow[]>([])
  const [forecast, setForecast] = useState<ForecastResponse | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [h, s, o] = await Promise.all([api.health(), api.dataSummary(), api.ohlc(90)])
      setHealth(h)
      setSummary(s)
      setOhlc(o)
      if (h.model_trained) {
        const f = await api.forecast(7)
        setForecast(f)
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal terhubung ke API')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  // ── Loading skeleton ──────────────────────────────────────────────
  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>◈</div>
        <div style={{ color: '#5a5a72', fontSize: 14 }}>Menghubungkan ke server…</div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}><Spinner /></div>
      </div>
    </div>
  )

  // ── Error state ───────────────────────────────────────────────────
  if (error) return (
    <div style={{ padding: 40 }}>
      <div className="card" style={{ padding: 32, borderColor: 'rgba(239,68,68,0.3)', textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 12 }}>⚠</div>
        <div style={{ color: '#ef4444', fontWeight: 600, marginBottom: 8 }}>Tidak dapat terhubung ke backend</div>
        <div style={{ color: '#5a5a72', fontSize: 13, marginBottom: 20 }}>{error}</div>
        <div style={{ color: '#5a5a72', fontSize: 12, marginBottom: 20 }}>
          Pastikan FastAPI berjalan di <code style={{ color: '#d4af37' }}>http://localhost:8000</code>
        </div>
        <button className="btn-gold" onClick={fetchAll}>Coba Lagi</button>
      </div>
    </div>
  )

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 className="text-gold-gradient" style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>
            Dashboard
          </h1>
          <p style={{ color: '#5a5a72', fontSize: 14, marginTop: 4 }}>
            Prediksi harga emas berjangka menggunakan XGBoost
          </p>
        </div>
        <button className="btn-ghost" onClick={fetchAll} style={{ fontSize: 13 }}>
          ↻ Refresh
        </button>
      </div>

      {/* Status Bar */}
      {health && (
        <div className="card animate-fade-in" style={{
          padding: '14px 20px', marginBottom: 24,
          display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <StatusDot ok={health.status === 'ok'} />
            <span style={{ color: '#8b8b9a' }}>API</span>
            <span style={{ color: health.status === 'ok' ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
              {health.status === 'ok' ? 'Online' : 'Error'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <StatusDot ok={health.data_loaded} />
            <span style={{ color: '#8b8b9a' }}>Data</span>
            <span style={{ color: health.data_loaded ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
              {health.data_loaded ? 'Loaded' : 'Not Loaded'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <StatusDot ok={health.model_trained} />
            <span style={{ color: '#8b8b9a' }}>Model</span>
            <span style={{ color: health.model_trained ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
              {health.model_trained ? 'Trained' : 'Not Trained'}
            </span>
          </div>
          {health.date_range && (
            <div style={{ fontSize: 13, color: '#8b8b9a', marginLeft: 'auto' }}>
              📅 {health.date_range}
            </div>
          )}
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
          <MetricCard
            label="Harga Terakhir"
            value={`$${summary.price_last.toLocaleString()}`}
            sub={`Per ${summary.date_end}`}
            color="#f0c040"
          />
          <MetricCard
            label="Total Data"
            value={summary.rows.toLocaleString()}
            sub={`${summary.date_start} — ${summary.date_end}`}
          />
          <MetricCard
            label="Harga Min"
            value={`$${summary.price_min.toLocaleString()}`}
            sub="Sepanjang periode"
            color="#5a8a5a"
          />
          <MetricCard
            label="Harga Maks"
            value={`$${summary.price_max.toLocaleString()}`}
            sub="Sepanjang periode"
            color="#c0a030"
          />
          {summary.n_features && (
            <MetricCard
              label="Jumlah Fitur"
              value={String(summary.n_features)}
              sub="Feature engineering"
              color="#7a7aaa"
            />
          )}
        </div>
      )}

      {/* OHLC Chart */}
      {ohlc.length > 0 && (
        <div className="card animate-fade-in" style={{ padding: '24px', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: '#f0ede8' }}>Harga Close — 90 Hari Terakhir</div>
              <div style={{ color: '#5a5a72', fontSize: 12, marginTop: 2 }}>Gold Futures (USD/troy oz)</div>
            </div>
            {health?.last_close && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#d4af37', fontWeight: 700, fontSize: 20 }}>
                  ${health.last_close.toLocaleString()}
                </div>
                <div style={{ color: '#5a5a72', fontSize: 11 }}>Live price</div>
              </div>
            )}
          </div>
          <div style={{ height: 260 }}>
            <LineChart data={ohlc.map(r => ({ date: r.date, close: r.close }))} />
          </div>
        </div>
      )}

      {/* Forecast Preview */}
      {forecast && (
        <div className="card animate-fade-in" style={{ padding: '24px', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15, color: '#f0ede8' }}>Prediksi 7 Hari ke Depan</div>
              <div style={{ color: '#5a5a72', fontSize: 12, marginTop: 2 }}>Recursive XGBoost forecast + 90% CI</div>
            </div>
            <Link href="/forecast" className="btn-ghost" style={{ fontSize: 12, padding: '7px 16px', textDecoration: 'none' }}>
              Lihat Detail →
            </Link>
          </div>
          <div style={{ height: 260 }}>
            <ForecastChart
              currentPrice={forecast.current_price}
              currentDate={forecast.current_date}
              forecasts={forecast.forecasts}
            />
          </div>
          {/* Mini table */}
          <div style={{ marginTop: 20, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr>
                  {['Tanggal','Forecast','CI Lower','CI Upper','Return %'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#5a5a72', fontWeight: 500, borderBottom: '1px solid rgba(212,175,55,0.1)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {forecast.forecasts.map((f, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '8px 12px', color: '#8b8b9a' }}>{f.date}</td>
                    <td style={{ padding: '8px 12px', color: '#d4af37', fontWeight: 600 }}>
                      ${f.forecast.toLocaleString()}
                    </td>
                    <td style={{ padding: '8px 12px', color: '#5a8a5a' }}>${f.ci_lower.toLocaleString()}</td>
                    <td style={{ padding: '8px 12px', color: '#c0a030' }}>${f.ci_upper.toLocaleString()}</td>
                    <td style={{ padding: '8px 12px', color: f.pred_ret >= 0 ? '#22c55e' : '#ef4444', fontFamily: 'monospace' }}>
                      {(f.pred_ret * 100).toFixed(3)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CTA if model not trained */}
      {health && !health.model_trained && (
        <div className="card animate-fade-in" style={{ padding: 32, textAlign: 'center', borderColor: 'rgba(212,175,55,0.25)' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⚙</div>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 8 }}>Model Belum Ditraining</div>
          <div style={{ color: '#5a5a72', fontSize: 13, marginBottom: 20 }}>
            Upload data CSV, lalu training model untuk melihat prediksi.
          </div>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <Link href="/upload" className="btn-gold" style={{ textDecoration: 'none', display: 'inline-block' }}>
              ⬆ Upload Data
            </Link>
            <Link href="/model" className="btn-ghost" style={{ textDecoration: 'none', display: 'inline-block' }}>
              Train Model
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
