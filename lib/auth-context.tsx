'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { UserInfo, verifyToken, logout as authLogout } from '@/lib/auth'

interface AuthContextType {
  user: UserInfo | null
  loading: boolean
  logout: () => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserInfo | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    const userData = await verifyToken()
    setUser(userData)
  }

  useEffect(() => {
    refresh().finally(() => setLoading(false))
  }, [])

  const logout = () => {
    authLogout()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
