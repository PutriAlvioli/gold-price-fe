'use client'

import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '@/lib/auth-context'
import { api } from '@/lib/api'
import { getAuthHeader } from '@/lib/auth'
import AdminSidebar from '../components/AdminSidebar'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

interface ModelMetrics {
  price_metrics: { mae: number; rmse: number; mape: number; r2: number }
  return_metrics: { rmse: number; r2: number }
  best_iteration: number; n_test_rows: number; train_rows: number; train_end_date: string
}

interface FeatureImportance { feature: string; importance: number }

function MetricCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div style={{ padding: '20px', background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', marginBottom: 8 }}>{label}</div>
      <div style={{ color: '#111827', fontSize: 24, fontWeight: 700 }}>{value}</div>
      {sub && <div style={{ color: '#9ca3af', fontSize: 11, marginTop: 4 }}>{sub}</div>}
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <div style={{ width: 4, height: 18, borderRadius: 2, background: '#d4af37' }} />
      <h2 style={{ fontSize: 14, fontWeight: 700, color: '#111827', textTransform: 'uppercase', margin: 0 }}>{children}</h2>
    </div>
  )
}

export default function AdminModelPage() {
  const { user, loading: authLoading } = useAuth()
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null)
  const [features, setFeatures] = useState<FeatureImportance[]>([])
  const [loading, setLoading] = useState(true)
  const [training, setTraining] = useState(false)

  const fetchMetrics = useCallback(async () => {
    try {
      const [m, f] = await Promise.all([api.metrics(), api.featureImportance(25)])
      setMetrics(m)
      setFeatures(f)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMetrics() }, [fetchMetrics])

  const handleTrain = async () => {
    setTraining(true)
    try {
      const res = await fetch(`${API_BASE}/model/train`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ train_end_date: '2024-01-01' }),
      })
      if (!res.ok) throw new Error('Training gagal')
      await fetchMetrics()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setTraining(false)
    }
  }

  if (authLoading) return <div style={{ minHeight: '100vh', background: '#fff' }} />
  if (user?.role !== 'admin') return null

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb' }}>
      <AdminSidebar />
      <main style={{ flex: 1, padding: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, color: '#111827' }}>Manajemen Model</h1>
            <p style={{ color: '#6b7280' }}>Pantau performa model XGBoost.</p>
          </div>
          <button onClick={handleTrain} disabled={training} style={{ background: '#111827', color: '#fff', padding: '12px 24px', borderRadius: 8, cursor: 'pointer', border: 'none' }}>
            {training ? 'Melatih...' : '⚙ Latih Ulang Model'}
          </button>
        </div>

        {metrics && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <SectionTitle>Informasi Model</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 20 }}>
              <MetricCard label="Iterasi Terbaik" value={metrics.best_iteration.toString()} />
              <MetricCard label="Data Training" value={metrics.train_rows.toLocaleString()} sub="Baris" />
              <MetricCard label="Data Testing" value={metrics.n_test_rows.toLocaleString()} sub="Baris" />
              <MetricCard label="Tanggal Akhir" value={metrics.train_end_date} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div style={{ background: '#fff', padding: 24, borderRadius: 16, border: '1px solid #e5e7eb' }}>
                <SectionTitle>Metrik Prediksi Harga</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                  <MetricCard label="MAE" value={metrics.price_metrics.mae.toFixed(4)} />
                  <MetricCard label="RMSE" value={metrics.price_metrics.rmse.toFixed(4)} />
                  <MetricCard label="MAPE" value={`${(metrics.price_metrics.mape * 100).toFixed(2)}%`} />
                  <MetricCard label="R² Score" value={metrics.price_metrics.r2.toFixed(4)} />
                </div>
              </div>
              <div style={{ background: '#fff', padding: 24, borderRadius: 16, border: '1px solid #e5e7eb' }}>
                <SectionTitle>Metrik Prediksi Return</SectionTitle>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 15 }}>
                  <MetricCard label="RMSE" value={metrics.return_metrics.rmse.toFixed(6)} />
                  <MetricCard label="R² Score" value={metrics.return_metrics.r2.toFixed(4)} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}