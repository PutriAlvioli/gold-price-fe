'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, googleLogin } from '@/lib/auth'
import Link from 'next/link'
import { GoogleLogin } from '@react-oauth/google'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(username, password)
      if (data.role === 'admin') router.push('/admin/dashboard')
      else router.push('/user/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal.')
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setLoading(true)
      setError('')
      const data = await googleLogin(credentialResponse.credential)
      if (data.role === 'admin') router.push('/admin/dashboard')
      else router.push('/user/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Login gagal.')
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      background: '#f9fafb', // Latar belakang putih bersih
      color: '#111827',
    }}>
      {/* ── Kiri: Brand Panel ── */}
      <div className="hidden lg:flex" style={{
        width: '45%',
        background: '#ffffff',
        borderRight: '1px solid #e5e7eb',
        padding: '60px',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#fff' }}>G</div>
          <span style={{ fontSize: 20, fontWeight: 700, color: '#111827' }}>GoldWatch</span>
        </div>

        <div>
          <h1 style={{ fontSize: 48, fontWeight: 800, color: '#111827', lineHeight: 1.1, marginBottom: 20 }}>
            Prediksi harga emas
          </h1>
          <p style={{ color: '#6b7280', fontSize: 16, lineHeight: 1.6, maxWidth: 380 }}>
            Analisis tren harga emas global dengan akurasi tinggi menggunakan model XGBoost.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 40 }}>
          {[{ val: '5.000+', label: 'Data Histori' }, { val: '97%', label: 'Akurasi' }].map(s => (
            <div key={s.label}>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#111827' }}>{s.val}</div>
              <div style={{ fontSize: 12, color: '#9ca3af', textTransform: 'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Kanan: Form Login ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ marginBottom: 40, textAlign: 'center' }}>
            <h2 style={{ fontSize: 28, color: '#111827', marginBottom: 8, fontWeight: 700 }}>Selamat Datang</h2>
            <p style={{ color: '#6b7280' }}>Silakan masuk ke akun Anda</p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 32, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {error && (
                <div style={{ padding: '12px', borderRadius: 8, background: '#fef2f2', color: '#dc2626', fontSize: 13, border: '1px solid #fecaca' }}>
                  {error}
                </div>
              )}

              <div>
                <label style={{ color: '#374151', fontSize: 12, marginBottom: 8, display: 'block', fontWeight: 600 }}>USERNAME</label>
                <input
                  style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #d1d5db', background: '#ffffff' }}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username"
                  required
                />
              </div>

              <div>
                <label style={{ color: '#374151', fontSize: 12, marginBottom: 8, display: 'block', fontWeight: 600 }}>KATA SANDI</label>
                <input
                  style={{ width: '100%', padding: '12px', borderRadius: 8, border: '1px solid #d1d5db', background: '#ffffff' }}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                style={{ width: '100%', padding: '14px', borderRadius: 8, fontWeight: 600, background: '#111827', color: '#fff', border: 'none', cursor: 'pointer' }}
              >
                {loading ? 'Memproses...' : 'Masuk Sekarang'}
              </button>
            </form>

            <div style={{ margin: '20px 0', textAlign: 'center', color: '#9ca3af', fontSize: 13, display: 'flex', alignItems: 'center' }}>
              <div style={{ flex: 1, height: 1, background: '#e5e7eb' }}></div>
              <span style={{ margin: '0 10px' }}>ATAU</span>
              <div style={{ flex: 1, height: 1, background: '#e5e7eb' }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {
                  setError('Google Login gagal. Silakan coba lagi.');
                }}
              />
            </div>
          </div>

          <p style={{ textAlign: 'center', color: '#6b7280', fontSize: 14, marginTop: 24 }}>
            Belum punya akun? <Link href="/register" style={{ color: '#111827', fontWeight: 600 }}>Daftar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}