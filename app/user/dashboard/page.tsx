'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { api, HealthResponse, DataSummary, OHLCRow } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import LineChart from '@/app/components/LineChart'
import UserSidebar from '../components/UserSidebar'
import Link from 'next/link'

function MetricCard({ label, value, sub, color = '#d4af37', icon }: {
  label: string; value: string; sub?: string; color?: string; icon?: string
}) {
  return (
    <div
      style={{
        padding: '20px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '10px'
      }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: '#5a5a72', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</div>
        {icon && <span style={{ fontSize: 18, opacity: 0.5 }}>{icon}</span>}
      </div>
      <div style={{ color, fontSize: 26, fontWeight: 700, lineHeight: 1, marginBottom: 4 }}>{value}</div>
      {sub && <div style={{ color: '#5a5a72', fontSize: 12, marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <div style={{ width: 3, height: 16, borderRadius: 2, background: '#FFFFFF' }} />
      <h2 style={{ fontSize: 13, fontWeight: 600, color: '#8b8b9a', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>{children}</h2>
    </div>
  )
}

export default function UserDashboard() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [summary, setSummary] = useState<DataSummary | null>(null)
  const [ohlc, setOhlc] = useState<OHLCRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && user !== null && user.role !== 'user') router.push('/login')
  }, [user, authLoading, router])

  const fetchAll = useCallback(async () => {
    setLoading(true); setError(null)
    try {
      const h = await api.health()
      setHealth(h)
      if (h.data_loaded) {
        const [s, o] = await Promise.all([api.dataSummary(), api.ohlc(90)])
        setSummary(s); setOhlc(o)
      } else {
        setSummary(null); setOhlc([])
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal terhubung ke API')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  if (authLoading || loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="animate-spin" style={{ width: 48, height: 48, borderRadius: '50%', border: '3px solid rgba(212,175,55,0.15)', borderTopColor: '#d4af37', margin: '0 auto 16px' }} />
        <div style={{ color: '#6b7280', fontSize: 14 }}>Memuat dashboard...</div>
      </div>
    </div>
  )

  if (error) return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <UserSidebar />
      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div className="card" style={{ padding: 40, textAlign: 'center', maxWidth: 400 }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⚠</div>
          <div style={{ color: '#ef4444', fontWeight: 600, marginBottom: 8 }}>Koneksi Gagal</div>
          <div style={{ color: '#5a5a72', fontSize: 13, marginBottom: 20 }}>{error}</div>
          <button className="btn-gold" onClick={fetchAll}>Coba Lagi</button>
        </div>
      </main>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#ffffff' }}>
      <UserSidebar />
      <main style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
        <div style={{ padding: '40px 40px 60px' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
            <div>
              <p style={{ fontSize: 12, color: '#5a5a72', margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Selamat datang, {user?.username}
              </p>
              <h1 style={{
                fontSize: 28, fontWeight: 700, margin: 0, color: '#111827'
              }}>Dashboard Emas</h1>
            </div>
            <Link href="/user/predict" className="btn-gold" style={{
              background: '#2563eb', color: '#ffffff', padding: '10px 18px',
              borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 500
            }}>
              ◎ Buat Prediksi
            </Link>
          </div>

          {/* Market Status */}
          {health && (
            <div style={{ marginBottom: 40 }}>
              <SectionTitle>Status Pasar</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 25 }}>
                <MetricCard label="Harga Terakhir" icon="" value={health.last_close ? `$${health.last_close.toFixed(2)}` : 'N/A'} color="#22c55e" />
                <MetricCard label="Data Tersedia" icon="" value={health.data_loaded ? 'Ya' : 'Tidak'} color={health.data_loaded ? '#22c55e' : '#ef4444'} />
                <MetricCard label="Model Siap" icon="" value={health.model_trained ? 'Ya' : 'Tidak'} color={health.model_trained ? '#22c55e' : '#f59e0b'} />
                <MetricCard label="Rentang Data" icon="" value={health.date_range || 'N/A'} />
              </div>
            </div>
          )}

          {/* Historical Summary */}
          {summary && (
            <div style={{ marginBottom: 40 }}>
              <SectionTitle>Ringkasan Historis</SectionTitle>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 20 }}>
                <MetricCard label="Total Data" icon="" value={summary.rows.toLocaleString('id-ID')} sub="baris historis" />
                <MetricCard label="Harga Minimum" icon="" value={`$${summary.price_min.toFixed(2)}`} color="#f59e0b" />
                <MetricCard label="Harga Maksimum" icon="" value={`$${summary.price_max.toFixed(2)}`} color="#22c55e" />
                <MetricCard label="Harga Penutupan" icon="" value={`$${summary.price_last.toFixed(2)}`} color="#d4af37" sub={`s.d. ${summary.date_end}`} />
                <MetricCard label="Fitur Analisis" icon="" value={summary.n_features?.toString() || '—'} color="#2563eb" sub="Termasuk Makro" />
              </div>
            </div>
          )}
          {/* Statistik Visual */}
          {summary && (
            <div style={{ marginBottom: 40 }}>
              <SectionTitle>Visualisasi Data</SectionTitle>

              <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: 24 }}>

                {/* Donut Chart Modern */}
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ marginBottom: 24, color: '#111827', fontSize: 16, fontWeight: 700 }}>Komposisi Harga</h3>

                  <div style={{
                    width: 200, height: 200, borderRadius: '50%',
                    background: `radial-gradient(circle at center, #fff 60%, transparent 60%), conic-gradient(#2563eb 0% 45%, #22c55e 45% 75%, #f59e0b 75% 100%)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{summary.rows.toLocaleString('id-ID')}</div>
                      <div style={{ fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Data Points</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 24, display: 'flex', gap: 16, fontSize: 12, fontWeight: 600 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#2563eb' }} />Terakhir</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#22c55e' }} />Max</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />Min</div>
                  </div>
                </div>

                {/* Bar Chart dengan Label */}
                <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                  <h3 style={{ marginBottom: 32, color: '#111827', fontSize: 16, fontWeight: 700 }}>Ringkasan Harga Emas</h3>

                  <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'center', gap: 40, height: 200 }}>
                    {[
                      { label: 'Minimum', val: summary.price_min, color: '#f59e0b' },
                      { label: 'Terakhir', val: summary.price_last, color: '#2563eb' },
                      { label: 'Maksimum', val: summary.price_max, color: '#22c55e' }
                    ].map((item, i) => (
                      <div key={i} style={{ textAlign: 'center', width: 80 }}>
                        <div style={{ fontSize: 11, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>${item.val.toLocaleString()}</div>
                        <div style={{
                          height: `${(item.val / summary.price_max) * 160}px`,
                          background: `linear-gradient(to top, ${item.color}, #d1d5db)`,
                          borderRadius: '8px 8px 0 0',
                          transition: 'height 0.8s ease-out'
                        }} />
                        <div style={{ marginTop: 12, fontSize: 12, fontWeight: 700, color: '#111827' }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Grafik Harga */}
          {ohlc.length > 0 && (
            <div style={{ marginBottom: 32 }}>
              <SectionTitle>Pergerakan Harga Emas</SectionTitle>

              <div
                style={{
                  background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}
              >
                {/* Header Statistik */}
                <div
                  style={{
                    padding: '20px 24px', borderBottom: '1px solid #e5e7eb', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)',
                    gap: 20
                  }}
                >
                  <div>
                    <div
                      style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}
                    >
                      Harga Terakhir
                    </div>
                    <div
                      style={{ fontSize: 24, fontWeight: 700, color: '#22c55e' }}
                    >
                      ${ohlc[ohlc.length - 1]?.close?.toFixed(2)}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}
                    >
                      Harga Tertinggi
                    </div>
                    <div
                      style={{ fontSize: 22, fontWeight: 700, color: '#2563eb' }}
                    >
                      $
                      {Math.max(...ohlc.map(x => x.high))
                        .toFixed(2)}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}
                    >
                      Harga Terendah
                    </div>
                    <div
                      style={{ fontSize: 22, fontWeight: 700, color: '#f59e0b' }}
                    >
                      $
                      {Math.min(...ohlc.map(x => x.low))
                        .toFixed(2)}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}
                    >
                      Total Data
                    </div>
                    <div
                      style={{ fontSize: 22, fontWeight: 700, color: '#111827' }}
                    >
                      {ohlc.length}
                    </div>
                  </div>
                </div>

                {/* Grafik */}
                <div
                  style={{ padding: 20, background: '#fafafa', height: 450 }}
                >
                  <LineChart data={ohlc} />
                </div>
              </div>
            </div>
          )}


          {/* CTA */}
          <div style={{ marginBottom: 32 }}>
            <SectionTitle>Aksi</SectionTitle>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 14,
              }}
            >
              <Link href="/user/predict" style={{ textDecoration: 'none' }}>
                <div
                  className="card-hover"
                  style={{
                    padding: 24, cursor: 'pointer', background: '#FFFFFF', borderRadius: 12, border: '1px solid #E5E7EB', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  }}
                >
                  <div
                    style={{
                      fontWeight: 600, color: '#111827', marginBottom: 6, fontSize: 16,
                    }}
                  >
                    Buat Prediksi
                  </div>

                  <div
                    style={{
                      fontSize: 13, color: '#4B5563',
                    }}
                  >
                    Prediksi harga emas hingga 30 hari ke depan
                  </div>
                </div>
              </Link>

              <Link href="/user/reports" style={{ textDecoration: 'none' }}>
                <div
                  className="card-hover"
                  style={{
                    padding: 24, cursor: 'pointer', background: '#FFFFFF',
                    borderRadius: 12, border: '1px solid #E5E7EB', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                  }}
                >
                  <div
                    style={{
                      fontWeight: 600, color: '#111827', marginBottom: 6, fontSize: 16,
                    }}
                  >
                    Laporan Saya
                  </div>

                  <div
                    style={{
                      fontSize: 13, color: '#4B5563',
                    }}
                  >
                    Lihat dan ekspor hasil prediksi yang tersimpan
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}