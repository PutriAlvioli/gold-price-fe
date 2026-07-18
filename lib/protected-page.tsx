'use client'

import { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

interface ProtectedPageProps {
  children: ReactNode
  requiredRole?: 'admin' | 'user'
}

export function ProtectedPage({ children, requiredRole }: ProtectedPageProps) {
  const router = useRouter()
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#07070f',
      }}>
        <div style={{
          textAlign: 'center',
        }}>
          <div style={{
            fontSize: 40,
            marginBottom: 16,
            color: '#d4af37',
          }}>◈</div>
          <div style={{ color: '#5a5a72', fontSize: 14 }}>Loading...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    router.push('/login')
    return null
  }

  if (requiredRole && user.role !== requiredRole) {
    router.push('/login')
    return null
  }

  return <>{children}</>
}
