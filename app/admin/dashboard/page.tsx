'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { api, HealthResponse, DataSummary, OHLCRow } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import LineChart from '@/app/components/LineChart'
import AdminSidebar from '../components/AdminSidebar'

// Komponen Card yang fleksibel
function MetricCard({ label, value, sub, color = '#111827', icon }: {
  label: string; value: string; sub?: string; color?: string; icon?: string
}) {
  return (
    <div style={{
      padding: '24px',
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: 16,
      boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ color: '#6b7280', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </div>
        {icon && <span style={{ fontSize: 18 }}>{icon}</span>}
      </div>
      <div>
        <div style={{ color, fontSize: 26, fontWeight: 800, lineHeight: 1, marginBottom: 6 }}>{value}</div>
        {sub && <div style={{ color: '#9ca3af', fontSize: 12 }}>{sub}</div>}
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
      <div style={{ width: 4, height: 18, borderRadius: 2, background: '#111827' }} />
      <h2 style={{ fontSize: 14, fontWeight: 700, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
        {children}
      </h2>
    </div>
  )
}

export default function AdminDashboard() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [summary, setSummary] = useState<DataSummary | null>(null)
  const [ohlc, setOhlc] = useState<OHLCRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const h = await api.health()
      setHealth(h)
      if (h.data_loaded) {
        const [s, o] = await Promise.all([api.dataSummary(), api.ohlc(90)])
        setSummary(s); setOhlc(o)
      } else {
        setSummary(null); setOhlc([])
      }
    } catch (e) {
      console.error(e)
      setError('Gagal memuat data dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!authLoading && user !== null && user.role !== 'admin') router.push('/login')
    if (!authLoading && user) fetchAll()
  }, [user, authLoading, router, fetchAll])

  if (authLoading || loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb', color: '#6b7280' }}>
      Memuat dashboard...
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#f9fafb' }}>
      <AdminSidebar />
      <main style={{ flex: 1, overflowY: 'auto', padding: '40px' }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px', color: '#111827' }}>Dashboard Admin</h1>
          <p style={{ color: '#6b7280', fontSize: 14 }}>Selamat datang kembali, {user?.username}.</p>
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626', borderRadius: 8, marginBottom: 20 }}>
            {error}
          </div>
        )}

        {/* System Status */}
        {health && (
          <div style={{ marginBottom: 40 }}>
            <SectionTitle>Status Sistem</SectionTitle>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)', // Memaksa 4 kolom tetap menyamping
              gap: 20
            }}>
              <MetricCard label="Status API" value={health.status === 'ok' ? 'Online' : 'Offline'} color={health.status === 'ok' ? '#059669' : '#dc2626'} />
              <MetricCard label="Data Tersedia" value={health.data_loaded ? 'Tersedia' : 'Belum Ada'} color={health.data_loaded ? '#059669' : '#d97706'} />
              <MetricCard label="Model Terlatih" value={health.model_trained ? 'Siap' : 'Belum Dilatih'} color={health.model_trained ? '#059669' : '#d97706'} />
              <MetricCard label="Jumlah Fitur" value={health.n_features?.toString() || '—'} />
            </div>
          </div>
        )}

        {/* Data Summary */}
        {summary && (
          <div style={{ marginBottom: 40 }}>
            <SectionTitle>Ringkasan Data</SectionTitle>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)', // Memaksa 5 kolom tetap menyamping
              gap: 20
            }}>
              <MetricCard label="Total Data" value={summary.rows.toLocaleString('id-ID')} sub="Baris Histori" />
              <MetricCard label="Harga Terendah" value={`$${summary.price_min.toFixed(2)}`} />
              <MetricCard label="Harga Tertinggi" value={`$${summary.price_max.toFixed(2)}`} />
              <MetricCard label="Harga Terakhir" value={`$${summary.price_last.toFixed(2)}`} sub={`s.d. ${summary.date_end}`} />
              <MetricCard label="Fitur Analisis" value={summary.n_features?.toString() || '—'} sub="Termasuk Makro" />
            </div>
          </div>
        )}

        {/* Chart Section */}
        {ohlc.length > 0 && (
          <div style={{ marginBottom: 40 }}>
            <SectionTitle>Grafik Harga (90 Hari Terakhir)</SectionTitle>
            <div style={{ background: '#ffffff', padding: 24, borderRadius: 16, border: '1px solid #e5e7eb', width: '100%' }}>
              <LineChart data={ohlc} />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}