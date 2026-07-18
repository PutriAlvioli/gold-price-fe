'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { register, googleLogin } from '@/lib/auth'
import Link from 'next/link'
import { GoogleLogin } from '@react-oauth/google'

type Field = { label: string; key: 'username' | 'email' | 'password' | 'confirmPassword'; type: string; placeholder: string; icon: string }

const FIELDS: Field[] = [
  { label: 'Nama Pengguna', key: 'username', type: 'text', placeholder: 'masukkan username', icon: '👤' },
  { label: 'Email', key: 'email', type: 'email', placeholder: 'masukkan email', icon: '✉️' },
  { label: 'Kata Sandi', key: 'password', type: 'password', placeholder: 'masukkan kata sandi', icon: '🔒' },
  { label: 'Konfirmasi', key: 'confirmPassword', type: 'password', placeholder: 'masukkan ulang kata sandi', icon: '🔐' },
]

export default function RegisterPage() {
  const router = useRouter()
  const [vals, setVals] = useState({ username: '', email: '', password: '', confirmPassword: '' })
  const [show, setShow] = useState({ password: false, confirmPassword: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const handleGoogleSuccess = async (credentialResponse: any) => {
    try {
      setLoading(true)
      setError('')
      const data = await googleLogin(credentialResponse.credential)
      if (data.role === 'admin') router.push('/admin/dashboard')
      else router.push('/user/dashboard')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pendaftaran dengan Google gagal.')
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const { username, email, password, confirmPassword } = vals
    if (!username || !email || !password || !confirmPassword) return setError('Semua field wajib diisi')
    if (password !== confirmPassword) return setError('Kata sandi tidak cocok')
    if (password.length < 6) return setError('Kata sandi minimal 6 karakter')
    setLoading(true)
    try {
      const data = await register(username, email, password)
      setSuccessMsg(data.message || 'Pendaftaran berhasil. Silakan cek email Anda untuk verifikasi akun.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Pendaftaran gagal')
    } finally {
      setLoading(false)
    }
  }

  const strength = (() => {
    const p = vals.password
    if (!p) return 0
    let s = 0
    if (p.length >= 8) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^a-zA-Z0-9]/.test(p)) s++
    return s
  })()

  const strengthLabel = ['', 'Lemah', 'Cukup', 'Kuat', 'Sangat Kuat'][strength]
  const strengthColor = ['', '#ef4444', '#f59e0b', '#22c55e', '#10b981'][strength]

  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f9fafb',
      color: '#111827', // Global text color
      padding: '40px 24px', boxSizing: 'border-box',
    }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 56, height: 56, borderRadius: 16,
            background: '#111827',
            fontSize: 26, fontWeight: 900, color: '#fff',
            marginBottom: 16,
          }}>G</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#111827', margin: '0 0 6px' }}>Buat Akun</h1>
          <p style={{ color: '#6b7280', fontSize: 14, margin: 0 }}>Bergabung dengan GoldWatch</p>
        </div>

        <div style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: 16, padding: '32px',
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
        }}>
          {successMsg ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>📧</div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 12 }}>Cek Email Anda</h2>
              <p style={{ color: '#6b7280', fontSize: 14, lineHeight: 1.6 }}>{successMsg}</p>
              <button 
                onClick={() => router.push('/login')}
                style={{ marginTop: 24, padding: '12px 24px', background: '#111827', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer' }}
              >
                Kembali ke Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {error && (
              <div style={{ padding: '12px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', fontSize: 13, color: '#dc2626' }}>
                ⚠ {error}
              </div>
            )}

            {FIELDS.map(({ label, key, type, placeholder, icon }) => {
              const isPass = type === 'password'
              const visible = isPass && show[key as 'password' | 'confirmPassword']
              return (
                <div key={key}>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#111827', marginBottom: 8, textTransform: 'uppercase' }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      style={{
                        width: '100%', padding: '12px 12px 12px 36px', borderRadius: 8,
                        border: '1px solid #d1d5db', background: '#ffffff', fontSize: 14,
                        color: '#111827' // Input text black
                      }}
                      type={visible ? 'text' : type}
                      value={vals[key]}
                      onChange={e => setVals(v => ({ ...v, [key]: e.target.value }))}
                      placeholder={placeholder}
                      disabled={loading}
                    />
                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }}>{icon}</span>
                    {isPass && (
                      <button type="button" onClick={() => setShow(s => ({ ...s, [key]: !s[key as 'password' | 'confirmPassword'] }))}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', opacity: 0.5 }}>
                        {visible ? '🙈' : '👁'}
                      </button>
                    )}
                  </div>
                  {key === 'password' && vals.password && (
                    <div style={{ marginTop: 8 }}>
                      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                        {[1, 2, 3, 4].map(i => <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= strength ? strengthColor : '#e5e7eb' }} />)}
                      </div>
                      <span style={{ fontSize: 10, color: strengthColor, fontWeight: 600 }}>{strengthLabel}</span>
                    </div>
                  )}
                </div>
              )
            })}

            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '14px', borderRadius: 8, fontWeight: 600,
              background: '#111827', color: '#fff', border: 'none', cursor: 'pointer', marginTop: 8
            }}>
              {loading ? 'Memproses...' : 'Daftar Sekarang'}
            </button>
          </form>
          )}

          {!successMsg && (
            <>
              <div style={{ margin: '20px 0', textAlign: 'center', color: '#9ca3af', fontSize: 13, display: 'flex', alignItems: 'center' }}>
                <div style={{ flex: 1, height: 1, background: '#e5e7eb' }}></div>
                <span style={{ margin: '0 10px' }}>ATAU</span>
                <div style={{ flex: 1, height: 1, background: '#e5e7eb' }}></div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => {
                    setError('Pendaftaran dengan Google gagal. Silakan coba lagi.');
                  }}
                />
              </div>
            </>
          )}

          <div style={{ marginTop: 24, textAlign: 'center', borderTop: '1px solid #f3f4f6', paddingTop: 20 }}>
            <p style={{ fontSize: 13, color: '#6b7280' }}>
              Sudah punya akun? <Link href="/login" style={{ color: '#111827', fontWeight: 700 }}>Masuk di sini</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}