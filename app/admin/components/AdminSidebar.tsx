'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: '◈' },
  { href: '/admin/upload', label: 'Upload Data', icon: '⬆' },
  { href: '/admin/model', label: 'Training Model', icon: '⚙' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, user } = useAuth()

  return (
    <aside style={{
      width: 240,
      minWidth: 240,
      background: '#ffffff',
      borderRight: '1px solid #e5e7eb',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      height: '100vh',
    }}>
      {/* Logo Section */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #f3f4f6' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: '#111827',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 800, color: '#ffffff',
          }}>G</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>GoldWatch</div>
            <div style={{ color: '#9ca3af', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Panel</div>
          </div>
        </div>
      </div>

      {/* User Profile Card */}
      <div style={{ padding: '16px', margin: '16px', borderRadius: 12, background: '#f9fafb', border: '1px solid #f3f4f6' }}>
        <div style={{ fontSize: 9, color: '#6b7280', textTransform: 'uppercase', marginBottom: 4 }}>Admin</div>
        <div style={{ color: '#111827', fontWeight: 600, fontSize: 13 }}>{user?.username ?? 'Admin'}</div>
      </div>

      {/* Nav Links */}
      <nav style={{ flex: 1, padding: '8px 16px' }}>
        {NAV.map(({ href, label, icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', borderRadius: 8, marginBottom: 4,
              textDecoration: 'none', fontSize: 13,
              fontWeight: active ? 600 : 500,
              color: active ? '#111827' : '#6b7280',
              background: active ? '#f3f4f6' : 'transparent',
              transition: 'all 0.2s',
            }}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout Footer */}
      <div style={{ padding: '16px' }}>
        <button
          onClick={() => { logout(); router.push('/login') }}
          style={{
            width: '100%', padding: '10px', borderRadius: 8,
            border: '1px solid #fee2e2',
            background: '#fef2f2',
            color: '#dc2626', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#fecaca')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#fef2f2')}
        >
          Keluar
        </button>
      </div>
    </aside>
  )
}