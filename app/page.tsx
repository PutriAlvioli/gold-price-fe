'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function Home() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading) {
      if (user) {
        // Only admins can login, so redirect to admin dashboard
        router.push('/admin/dashboard')
      } else {
        // Redirect to login
        router.push('/login')
      }
    }
  }, [user, loading, router])

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #07070f 0%, #1a1a2e 100%)',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 16, color: '#d4af37' }}>◈</div>
        <div style={{ color: '#5a5a72', fontSize: 14 }}>GoldWatch AI — Loading...</div>
      </div>
    </div>
  )
}
