'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/',         label: 'Dashboard',    icon: '◈' },
  { href: '/upload',   label: 'Upload Data',  icon: '⬆' },
  { href: '/model',    label: 'Model',        icon: '⚙' },
  { href: '/forecast', label: 'Forecast',     icon: '◎' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside style={{
      width: 220,
      minWidth: 220,
      background: 'rgba(10,10,20,0.95)',
      borderRight: '1px solid rgba(212,175,55,0.12)',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      height: '100vh',
      backdropFilter: 'blur(12px)',
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 20px 24px', borderBottom: '1px solid rgba(212,175,55,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg,#d4af37,#a08020)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 800, color: '#07070f',
          }}>G</div>
          <div>
            <div className="text-gold-gradient" style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>
              GoldWatch
            </div>
            <div style={{ color: '#5a5a72', fontSize: 11, marginTop: 1 }}>AI Prediction</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px' }}>
        {NAV.map(({ href, label, icon }) => {
          const active = pathname === href
          return (
            <Link key={href} href={href} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 9,
              marginBottom: 3,
              textDecoration: 'none',
              fontWeight: active ? 600 : 400,
              fontSize: 14,
              color: active ? '#d4af37' : '#8b8b9a',
              background: active ? 'rgba(212,175,55,0.1)' : 'transparent',
              border: active ? '1px solid rgba(212,175,55,0.2)' : '1px solid transparent',
              transition: 'all 0.18s',
            }}>
              <span style={{ fontSize: 16, opacity: active ? 1 : 0.6 }}>{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid rgba(212,175,55,0.08)',
        fontSize: 11,
        color: '#5a5a72',
      }}>
        <div style={{ marginBottom: 4 }}>XGBoost Backend</div>
        <div style={{ color: '#3a3a50' }}>localhost:8000</div>
      </div>
    </aside>
  )
}
