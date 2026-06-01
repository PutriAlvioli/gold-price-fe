'use client'

import { useState, useRef, DragEvent } from 'react'
import { api } from '@/lib/api'

export default function UploadPage() {
  const [dragging,  setDragging]  = useState(false)
  const [file,      setFile]      = useState<File | null>(null)
  const [status,    setStatus]    = useState<'idle' | 'uploading' | 'ok' | 'error'>('idle')
  const [message,   setMessage]   = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.csv')) { setStatus('error'); setMessage('Hanya file .csv yang diterima.'); return }
    setFile(f)
    setStatus('idle')
    setMessage('')
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault(); setDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (f) handleFile(f)
  }

  const upload = async () => {
    if (!file) return
    setStatus('uploading')
    try {
      const res = await api.uploadCsv(file)
      setStatus('ok')
      setMessage(res.message)
    } catch (e: unknown) {
      setStatus('error')
      setMessage(e instanceof Error ? e.message : 'Upload gagal')
    }
  }

  return (
    <div style={{ padding: '32px 36px', maxWidth: 780 }}>
      <h1 className="text-gold-gradient" style={{ fontSize: 26, fontWeight: 700, margin: '0 0 6px' }}>
        Upload Data
      </h1>
      <p style={{ color: '#5a5a72', fontSize: 14, marginBottom: 32 }}>
        Upload file CSV format Investing.com untuk memuat data historis emas.
      </p>

      {/* Drop Zone */}
      <div
        className="card"
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          padding: 48,
          textAlign: 'center',
          cursor: 'pointer',
          borderStyle: 'dashed',
          borderColor: dragging ? '#d4af37' : file ? 'rgba(212,175,55,0.4)' : 'rgba(212,175,55,0.18)',
          background: dragging ? 'rgba(212,175,55,0.05)' : 'rgba(15,15,28,0.5)',
          transition: 'all 0.2s',
          marginBottom: 20,
        }}>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          style={{ display: 'none' }}
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
        />
        <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.6 }}>⬆</div>
        {file ? (
          <>
            <div style={{ color: '#d4af37', fontWeight: 600, fontSize: 16, marginBottom: 6 }}>
              📄 {file.name}
            </div>
            <div style={{ color: '#5a5a72', fontSize: 13 }}>
              {(file.size / 1024).toFixed(1)} KB — Klik untuk ganti file
            </div>
          </>
        ) : (
          <>
            <div style={{ color: '#8b8b9a', fontSize: 15, fontWeight: 500, marginBottom: 6 }}>
              Drag & drop file CSV di sini
            </div>
            <div style={{ color: '#5a5a72', fontSize: 13 }}>atau klik untuk memilih file</div>
          </>
        )}
      </div>

      {/* Upload Button */}
      <button
        className="btn-gold"
        onClick={upload}
        disabled={!file || status === 'uploading'}
        style={{ width: '100%', fontSize: 15, padding: '13px 0' }}>
        {status === 'uploading' ? '⏳ Mengupload…' : '⬆  Upload CSV'}
      </button>

      {/* Status Message */}
      {message && (
        <div className="card animate-fade-in" style={{
          marginTop: 16, padding: '14px 18px',
          borderColor: status === 'ok' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)',
          color: status === 'ok' ? '#22c55e' : '#ef4444',
          fontSize: 14,
        }}>
          {status === 'ok' ? '✓ ' : '✗ '}{message}
        </div>
      )}

      {/* Format Guide */}
      <div className="card" style={{ padding: 24, marginTop: 28 }}>
        <div style={{ fontWeight: 600, marginBottom: 14, color: '#d4af37', fontSize: 14 }}>
          Format CSV (Investing.com Indonesia)
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                {['Kolom','Contoh','Keterangan'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '8px 14px', color: '#5a5a72', borderBottom: '1px solid rgba(212,175,55,0.12)', fontWeight: 500 }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Tanggal',    '13/05/2025', 'Tanggal (DD/MM/YYYY)'],
                ['Terakhir',   '3.235,40',   'Harga penutupan'],
                ['Pembukaan',  '3.230,10',   'Harga pembukaan'],
                ['Tertinggi',  '3.250,00',   'Harga tertinggi'],
                ['Terendah',   '3.220,50',   'Harga terendah'],
                ['Vol.',       '153,24K',    'Volume perdagangan'],
                ['Perubahan%', '-0,43%',     'Perubahan harian %'],
              ].map(([col, ex, ket]) => (
                <tr key={col} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '8px 14px', color: '#d4af37', fontFamily: 'monospace', fontWeight: 600 }}>{col}</td>
                  <td style={{ padding: '8px 14px', color: '#8b8b9a', fontFamily: 'monospace' }}>{ex}</td>
                  <td style={{ padding: '8px 14px', color: '#5a5a72' }}>{ket}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: 14, fontSize: 12, color: '#5a5a72', padding: '10px 14px', background: 'rgba(212,175,55,0.04)', borderRadius: 8 }}>
          💡 Ekspor data dari <strong style={{ color: '#8b8b9a' }}>Investing.com</strong> → Gold Futures → Download data historis (format Indonesia)
        </div>
      </div>
    </div>
  )
}
