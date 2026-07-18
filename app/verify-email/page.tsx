'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { verifyEmail } from '@/lib/auth'
import Link from 'next/link'

function VerifyContent() {
  const searchParams = useSearchParams()
  const email = searchParams.get('email')
  const token = searchParams.get('token')

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Memverifikasi email Anda...')

  useEffect(() => {
    if (!email || !token) {
      setStatus('error')
      setMessage('Tautan verifikasi tidak valid atau tidak lengkap.')
      return
    }

    verifyEmail(email, token)
      .then((res) => {
        setStatus('success')
        setMessage(res.message || 'Email Anda berhasil diverifikasi. Silakan login.')
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.message || 'Gagal memverifikasi email.')
      })
  }, [email, token])

  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: 16, padding: '40px',
      maxWidth: 400, width: '100%',
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
      textAlign: 'center'
    }}>
      {status === 'loading' && (
        <div>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Memproses...</h2>
          <p style={{ color: '#6b7280' }}>{message}</p>
        </div>
      )}
      
      {status === 'success' && (
        <div>
          <div style={{ fontSize: 40, marginBottom: 16 }}>✅</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Berhasil!</h2>
          <p style={{ color: '#6b7280', marginBottom: 24 }}>{message}</p>
          <Link href="/login" style={{
            display: 'inline-block', width: '100%', padding: '12px',
            background: '#111827', color: '#fff', borderRadius: 8, fontWeight: 600,
            textDecoration: 'none'
          }}>
            Pergi ke Login
          </Link>
        </div>
      )}

      {status === 'error' && (
        <div>
          <div style={{ fontSize: 40, marginBottom: 16 }}>❌</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: '#dc2626' }}>Gagal</h2>
          <p style={{ color: '#6b7280', marginBottom: 24 }}>{message}</p>
          <Link href="/register" style={{
            display: 'inline-block', width: '100%', padding: '12px',
            background: '#f3f4f6', color: '#111827', borderRadius: 8, fontWeight: 600,
            textDecoration: 'none'
          }}>
            Kembali ke Pendaftaran
          </Link>
        </div>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f9fafb', color: '#111827'
    }}>
      <Suspense fallback={<div>Memuat...</div>}>
        <VerifyContent />
      </Suspense>
    </div>
  )
}
