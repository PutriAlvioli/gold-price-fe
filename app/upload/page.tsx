'use client'

import { useState, useRef, DragEvent } from 'react'
import { api } from '@/lib/api'

export default function UploadPage() {
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.csv')) {
      setStatus('error');
      setMessage('Hanya file .csv yang diterima.');
      return
    }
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
    <div className="w-full p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-gold-gradient text-3xl font-bold mb-2">Upload Data Historis</h1>
        <p className="text-muted text-sm">
          Kelola dataset emas Anda. Pastikan file menggunakan format Investing.com Indonesia agar terbaca oleh sistem.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Kolom Kiri: Upload Area */}
        <div className="flex flex-col gap-4">
          <div
            className="card card-hover"
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            style={{
              padding: '60px 40px',
              textAlign: 'center',
              cursor: 'pointer',
              borderStyle: 'dashed',
              borderWidth: '2px',
              borderColor: dragging ? 'var(--color-gold)' : file ? 'rgba(212,175,55,0.4)' : 'var(--color-border)',
              background: dragging ? 'rgba(212,175,55,0.05)' : 'var(--color-surface)',
              transition: 'all 0.3s ease',
            }}>
            <input ref={inputRef} type="file" accept=".csv" className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />

            <div className="text-4xl mb-4 opacity-50">⬆</div>
            {file ? (
              <div className="text-gold font-semibold truncate">{file.name}</div>
            ) : (
              <div className="text-muted">Drag & drop atau <span className="text-gold underline">pilih file</span></div>
            )}
          </div>

          <button
            className="btn-gold w-full py-4 text-lg"
            onClick={upload}
            disabled={!file || status === 'uploading'}>
            {status === 'uploading' ? '⏳ Memproses...' : 'Upload ke Server'}
          </button>
        </div>

        {/* Kolom Kanan: Panduan Format */}
        <div className="card p-6">
          <h3 className="text-gold font-semibold mb-4 text-sm uppercase tracking-wider">Spesifikasi Format CSV</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border text-muted">
                  <th className="text-left py-2 px-2">Kolom</th>
                  <th className="text-left py-2 px-2">Contoh</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Tanggal', '13/05/2025'],
                  ['Terakhir', '3.235,40'],
                  ['Pembukaan', '3.230,10'],
                  ['Tertinggi', '3.250,00'],
                  ['Terendah', '3.220,50'],
                  ['WTI', '75,40'],
                  ['FedRate', '5,25'],
                  ['DollarIndex', '104,20'],
                  ['InflationExpectation', '2,10'],
                  ['Return', '-0,0043']
                ].map(([col, val]) => (
                  <tr key={col} className="border-b border-border/30">
                    <td className="py-3 px-2 font-mono text-gold">{col}</td>
                    <td className="py-3 px-2 font-mono text-muted">{val}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <div className={`mt-6 p-4 rounded-lg border ${status === 'ok' ? 'border-success/30 text-success' : 'border-danger/30 text-danger'}`}>
          {status === 'ok' ? '✅ ' : '❌ '}{message}
        </div>
      )}
    </div>
  )
}