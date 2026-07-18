'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

const NAV = [
  { href: '/user/dashboard', label: 'Dashboard', icon: '◈' },
  { href: '/user/predict', label: 'Prediksi', icon: '◎' },
  { href: '/user/reports', label: 'Laporan Saya', icon: '📊' },
]

export default function UserSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout, user } = useAuth()

  return (
    <aside style={{
      width: 230, minWidth: 230,
      background: '#ffffff',
      borderRight: '1px solid #e5e7eb',
      display: 'flex', flexDirection: 'column',
      position: 'sticky', top: 0, height: '100vh',
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 11,
            background: '#2563eb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 19, fontWeight: 800, color: '#ffffff',
            boxShadow: '0 0 20px rgba(212,175,55,0.2)',
          }}>G</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', lineHeight: 1.2 }}>GoldWatch</div>
            <div style={{ color: '#6b7280', fontSize: 10, marginTop: 2, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Prediksi Emas</div>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div style={{ padding: '14px 16px', margin: '14px 12px 4px', borderRadius: 10, background: '#f9fafb', border: '1px solid #e5e7eb' }}>
        <div style={{ fontSize: 10, color: '#5a5a72', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Selamat datang</div>
        <div style={{ color: '#111827', fontWeight: 700, fontSize: 13 }}>{user?.username ?? '...'}</div>
        <div style={{
          display: 'inline-block', marginTop: 5, fontSize: 9, fontWeight: 600,
          color: '#2563eb',
          background: '#eff6ff',
          border: '1px solid #bfdbfe',
          padding: '2px 8px', borderRadius: 20, textTransform: 'uppercase', letterSpacing: '0.05em',
        }}>Pengguna</div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px 12px' }}>
        <div
          style={{
            fontSize: 10,
            color: '#6b7280', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '8px 10px 6px',
          }}
        >
          Menu
        </div>

        {NAV.map(({ href, label, icon }) => {
          const active = pathname === href

          return (
            <Link
              key={href}
              href={href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                marginBottom: 4,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: active ? 600 : 500,
                color: active ? '#2563eb' : '#374151',
                background: active ? '#eff6ff' : 'transparent',
                borderLeft: active
                  ? '3px solid #2563eb'
                  : '3px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              <span
                style={{
                  width: 20, textAlign: 'center', fontSize: 15,
                }}
              >
                {icon}
              </span>
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 12px', borderTop: '1px solid #e5e7eb' }}>
        <button
          onClick={() => { logout(); router.push('/login') }}
          style={{
            width: '100%', padding: '10px 12px', borderRadius: 8,
            border: '1px solid #fecaca', background: '#fef2f2', color: '#dc2626', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 6,
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = '#fee2e2')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = '#fef2f2')
          }>
          Logout
        </button>
      </div>
    </aside>
  )
}