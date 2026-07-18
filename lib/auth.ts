'use client'

export interface AuthResponse {
  access_token: string
  token_type: string
  user_id: number
  username: string
  role: string
}

export interface UserInfo {
  user_id: number
  username: string
  email: string
  role: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

// ── Token Management ───────────────────────────────────────
export function setToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token)
  }
}

export function getToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token')
  }
  return null
}

export function removeToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token')
  }
}

export function getAuthHeader(): Record<string, string> {
  const token = getToken()
  return token ? { 'Authorization': `Bearer ${token}` } : {}
}

// ── Auth API Calls ────────────────────────────────────────
export async function login(username: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  
  const data = await res.json()
  
  if (!res.ok) {
    const errorMsg = data?.detail || 'Login failed'
    throw new Error(errorMsg)
  }
  
  setToken(data.access_token)
  return data
}

export async function register(
  username: string,
  email: string,
  password: string,
  adminKey?: string
): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username,
      email,
      password,
      admin_key: adminKey || undefined,
    }),
  })
  
  const data = await res.json()
  
  if (!res.ok) {
    const errorMsg = data?.detail || 'Registration failed'
    throw new Error(errorMsg)
  }
  
  return data
}

export async function verifyEmail(email: string, token: string): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, token }),
  })
  const data = await res.json()
  if (!res.ok) {
    throw new Error(data?.detail || 'Verifikasi gagal')
  }
  return data
}

export async function googleLogin(id_token: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_token }),
  })
  
  const data = await res.json()
  
  if (!res.ok) {
    const errorMsg = data?.detail || 'Google Login failed'
    throw new Error(errorMsg)
  }
  
  setToken(data.access_token)
  return data
}

export async function verifyToken(): Promise<UserInfo | null> {
  const token = getToken()
  if (!token) return null
  
  const res = await fetch(`${API_BASE}/auth/verify`, {
    method: 'GET',
    headers: getAuthHeader(),
  })
  
  if (!res.ok) {
    removeToken()
    return null
  }
  
  return res.json()
}

export function logout() {
  removeToken()
}
