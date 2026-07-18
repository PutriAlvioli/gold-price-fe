'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { getAuthHeader } from '@/lib/auth'
import UserSidebar from '../components/UserSidebar'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

export default function UserProfilePage() {
  const router = useRouter()
  const { user, refresh } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setUsername(user.username)
      setEmail(user.email)
    }
  }, [user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setMessage('')
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ username, email, password: password || undefined }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.detail || 'Gagal memperbarui profil')
      await refresh()
      setMessage('Profil berhasil diperbarui')
      setPassword('')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f9fafb' }}>
      <UserSidebar />
      <main style={{ flex: 1, padding: 40 }}>
        <div style={{ maxWidth: 700, margin: '0 auto', background: '#fff', borderRadius: 20, padding: 32, border: '1px solid #e5e7eb' }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 8 }}>Edit Profil</h1>
          <p style={{ color: '#6b7280', marginBottom: 24 }}>Perbarui username, email, dan kata sandi akun Anda.</p>

          {message && <div style={{ padding: 12, background: '#ecfdf5', color: '#047857', borderRadius: 8, marginBottom: 16 }}>{message}</div>}
          {error && <div style={{ padding: 12, background: '#fef2f2', color: '#dc2626', borderRadius: 8, marginBottom: 16 }}>{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Username</label>
              <input value={username} onChange={(e) => setUsername(e.target.value)} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #d1d5db' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #d1d5db' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Kata Sandi Baru (opsional)</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Kosongkan jika tidak ingin mengubah" style={{ width: '100%', padding: 12, borderRadius: 8, border: '1px solid #d1d5db' }} />
            </div>
            <button type="submit" disabled={loading} style={{ padding: '12px 16px', background: '#111827', color: '#fff', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700 }}>
              {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
