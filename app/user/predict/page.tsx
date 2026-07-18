'use client'

import { useState } from 'react'
import { api, ForecastResponse } from '@/lib/api'
import { getAuthHeader } from '@/lib/auth'
import ForecastChart from '@/app/components/ForecastChart'
import UserSidebar from '../components/UserSidebar'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
      <div style={{ width: 3, height: 16, borderRadius: 2, background: '#111827' }} />
      <h2 style={{ fontSize: 13, fontWeight: 700, color: '#111827', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>{children}</h2>
    </div>
  )
}

export default function UserPredictPage() {
  const [days, setDays] = useState(7)
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [forecast, setForecast] = useState<ForecastResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reportName, setReportName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const handleAnalyze = async () => {
    setLoading(true); setError(''); setSaveSuccess(false)
    try {
      // Mengirimkan startDate dan days ke API
      const data = await api.forecast(days, 42, startDate)
      setForecast(data)
      setReportName(`Analisis Emas ${startDate} - ${days} Hari`)
    } catch (err: any) {
      setError(err?.message || 'Gagal menjalankan analisis')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveReport = async () => {
    if (!forecast || !reportName.trim()) return setError('Nama laporan wajib diisi')
    setSaving(true)
    try {
      const response = await fetch(`${API_BASE}/user/reports/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ report_name: reportName, forecast_data: JSON.stringify(forecast) }),
      })
      if (!response.ok) throw new Error('Gagal menyimpan')
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch (err: any) {
      setError(err?.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#f9fafb' }}>
      <UserSidebar />
      <main style={{ flex: 1, padding: 40, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        <div style={{
          background: '#ffffff',
          padding: '40px',
          borderRadius: '24px',
          boxShadow: '0 20px 40px -10px rgba(0,0,0,0.08), 0 0 10px rgba(0,0,0,0.02)',
          border: '1px solid #e5e7eb',
          width: '100%',
          maxWidth: '1100px'
        }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 40 }}>Analisis Tren Harga Emas</h1>

          <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24 }}>
          {/* Controls */}
          <div>
            <SectionTitle>Pengaturan Analisis</SectionTitle>
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 8 }}>TANGGAL MULAI:</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #d1d5db', marginBottom: 20 }} />

              <label style={{ fontSize: 11, fontWeight: 700, display: 'block', marginBottom: 8 }}>JUMLAH HARI KE DEPAN: {days}</label>
              <input type="range" min="1" max="30" value={days} onChange={(e) => setDays(Number(e.target.value))} style={{ width: '100%', marginBottom: 20 }} />

              <button onClick={handleAnalyze} disabled={loading} style={{ width: '100%', padding: 12, background: '#111827', color: '#fff', borderRadius: 8, cursor: 'pointer' }}>
                {loading ? 'Memproses...' : 'Jalankan Analisis'}
              </button>
            </div>
          </div>

          {/* Results */}
          <div>
            {forecast ? (
              <div style={{ background: '#fff', padding: 24, borderRadius: 16, border: '1px solid #e5e7eb' }}>
                <SectionTitle>Hasil Prediksi: {startDate} s/d {days} hari kedepan</SectionTitle>
                <ForecastChart 
                  currentPrice={forecast.current_price} 
                  currentDate={startDate} // Menggunakan startDate dari input user
                  forecasts={forecast.forecasts} 
                />
                
                <div style={{ marginTop: 20 }}>
                   <input value={reportName} onChange={(e) => setReportName(e.target.value)} style={{ padding: 10, border: '1px solid #ccc', borderRadius: 8, width: '70%' }} />
                   <button onClick={handleSaveReport} style={{ padding: 10, marginLeft: 10, background: '#22c55e', color: '#fff', border: 'none', borderRadius: 8 }}>
                     {saving ? '...' : 'Simpan Laporan'}
                   </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: 80, border: '2px dashed #e5e7eb', textAlign: 'center', borderRadius: 16 }}>
                Silakan pilih tanggal dan durasi, lalu jalankan analisis.
              </div>
            )}
          </div>
          </div>
        </div>
      </main>
    </div>
  )
}