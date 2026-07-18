'use client'

import { useState, useRef } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getAuthHeader } from '@/lib/auth'
import AdminSidebar from '../components/AdminSidebar'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

export default function AdminUploadPage() {
  const { user, loading: authLoading } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const handleFileSelect = (file: File | undefined) => {
    if (file && file.name.endsWith('.csv')) {
      setSelectedFile(file)
      setError('')
      setSuccess('')
    } else if (file) {
      setError('Harap unggah file dengan format .csv')
      setSelectedFile(null)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedFile) return setError('Pilih file terlebih dahulu')

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const res = await fetch(`${API_BASE}/data/upload`, {
        method: 'POST',
        headers: getAuthHeader(),
        body: formData,
      })

      if (!res.ok) throw new Error(await res.text())

      const data = await res.json()
      setSuccess(data.message || 'Data berhasil diunggah.')
      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) return <div className="min-h-screen bg-gray-50" />
  if (!user || user.role !== 'admin') return null

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <AdminSidebar />

      <main className="flex-1 overflow-y-auto">
        <div className="p-10 max-w-5xl mx-auto">

          <div className="mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">Upload Data</h1>
            <p className="text-gray-500 text-lg">Kelola dan unggah dataset harga emas baru ke sistem.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">

            {/* Upload Card - Putih Bersih */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
              <form onSubmit={handleUpload} className="flex flex-col gap-6">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFileSelect(e.dataTransfer.files[0]) }}
                  className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${dragOver ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                >
                  <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={(e) => handleFileSelect(e.target.files?.[0])} />
                  <div className="text-4xl mb-3">{selectedFile ? '📄' : '📤'}</div>
                  <div className="font-semibold text-gray-700">
                    {selectedFile ? selectedFile.name : 'Klik atau drag file CSV di sini'}
                  </div>
                </div>

                {error && <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>}
                {success && <div className="p-3 bg-green-50 text-green-600 text-sm rounded-lg border border-green-100">{success}</div>}

                <button
                  type="submit"
                  disabled={!selectedFile || loading}
                  className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Mengunggah...' : 'Upload Data'}
                </button>
              </form>
            </div>

            {/* Info Section - Putih Bersih */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-6 uppercase tracking-wider text-sm">Info Sistem</h3>
              <div className="space-y-4">
                {[
                  { title: 'Validasi Otomatis', desc: 'Sistem mengecek format file secara instan.' },
                  { title: 'Integrasi Model', desc: 'Data siap digunakan untuk analisis prediksi.' },
                  { title: 'Keamanan Data', desc: 'Proses unggah terlindungi dengan autentikasi.' }
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="font-semibold text-gray-900 mb-1">{item.title}</div>
                    <div className="text-xs text-gray-500">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}