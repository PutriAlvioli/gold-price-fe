'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import { getAuthHeader } from '@/lib/auth'
import UserSidebar from '../components/UserSidebar'

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

interface Report {
  id: number
  report_name: string
  created_at: string
}

export default function UserReportsPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [reportDetail, setReportDetail] = useState<any>(null)

  useEffect(() => {
    fetchReports()
  }, [])

  const fetchReports = async () => {
    try {
      const res = await fetch(`${API_BASE}/user/reports`, {
        headers: getAuthHeader()
      })

      if (!res.ok) throw new Error('Gagal memuat laporan')

      const data = await res.json()
      setReports(data)

      if (data.length > 0) {
        handleSelectReport(data[0])
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectReport = async (report: Report) => {
    setSelectedReport(report)

    try {
      const res = await fetch(
        `${API_BASE}/user/reports/${report.id}`,
        {
          headers: getAuthHeader()
        }
      )

      const data = await res.json()
      setReportDetail(JSON.parse(data.forecast_data))
    } catch (err) {
      console.error(err)
    }
  }

  const exportToCSV = () => {
    if (!selectedReport || !reportDetail) return

    const headers = ['Tanggal', 'Prediksi Harga', 'Return (%)']

    const rows = reportDetail.forecasts.map((item: any) => [
      item.date,
      item.forecast.toFixed(2),
      (item.pred_ret * 100).toFixed(2)
    ])

    const csvContent = [
      [`Nama Laporan`, selectedReport.report_name].join(','),
      [`Harga Saat Ini`, reportDetail.current_price.toFixed(2)].join(','),
      [`Jumlah Hari Prediksi`, reportDetail.forecasts.length].join(','),
      [`Tanggal Export`, new Date().toLocaleString()].join(','),
      '',
      headers.join(','),
      ...rows.map((row: any[]) => row.join(','))
    ].join('\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent], // UTF-8 BOM agar Excel mendukung karakter Indonesia
      {
        type: 'text/csv;charset=utf-8;'
      }
    )

    const url = window.URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `${selectedReport.report_name}.csv`

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        Memuat laporan...
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        width: '100%',
        background: '#F8FAFC'
      }}
    >
      <UserSidebar />

      <main
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '350px 1fr',
          height: '100vh',
          overflow: 'hidden'
        }}
      >
        {/* Sidebar Laporan */}
        <div
          style={{
            borderRight: '1px solid #e2e8f0',
            background: '#ffffff',
            overflowY: 'auto'
          }}
        >
          <div
            style={{
              padding: 24,
              borderBottom: '1px solid #e2e8f0'
            }}
          >
            <h2
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: '#0f172a'
              }}
            >
              Riwayat Laporan
            </h2>

            <p
              style={{
                fontSize: 12,
                color: '#64748b'
              }}
            >
              {reports.length} laporan ditemukan
            </p>
          </div>

          {reports.map((report) => (
            <div
              key={report.id}
              onClick={() => handleSelectReport(report)}
              style={{
                padding: 20,
                borderBottom: '1px solid #f1f5f9',
                cursor: 'pointer',
                background:
                  selectedReport?.id === report.id
                    ? '#FFFBEB'
                    : 'transparent',
                borderLeft:
                  selectedReport?.id === report.id
                    ? '4px solid #d4af37'
                    : '4px solid transparent'
              }}
            >
              <div
                style={{
                  fontWeight: 600,
                  color: '#0f172a'
                }}
              >
                {report.report_name}
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: '#94a3b8',
                  marginTop: 4
                }}
              >
                {new Date(report.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* Detail Laporan */}
        <div
          style={{
            padding: 40,
            overflowY: 'auto'
          }}
        >
          {selectedReport && reportDetail ? (
            <div>
              {/* Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 30
                }}
              >
                <div>
                  <h1
                    style={{
                      fontSize: 24,
                      fontWeight: 800
                    }}
                  >
                    {selectedReport.report_name}
                  </h1>

                  <p
                    style={{
                      color: '#64748b'
                    }}
                  >
                    Detail analisis prediksi harga emas
                  </p>
                </div>
                
                <button
                  onClick={exportToCSV}
                  className="btn-gold"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#111827', // Use dark button style for contrast
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '10px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  Export CSV
                </button>
              </div>

              {/* Statistik */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 16,
                  marginBottom: 30
                }}
              >
                {[
                  {
                    l: 'Harga Saat Ini',
                    v: `$${reportDetail.current_price.toFixed(2)}`
                  },
                  {
                    l: 'Hari Prediksi',
                    v: reportDetail.forecasts.length
                  },
                  {
                    l: 'Max Harga',
                    v: `$${Math.max(
                      ...reportDetail.forecasts.map(
                        (f: any) => f.forecast
                      )
                    ).toFixed(2)}`
                  }
                ].map((item, i) => (
                  <div
                    key={i}
                    style={{
                      background: '#fff',
                      padding: 20,
                      borderRadius: 12,
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <div
                      style={{
                        fontSize: 11,
                        textTransform: 'uppercase',
                        color: '#94a3b8',
                        fontWeight: 600
                      }}
                    >
                      {item.l}
                    </div>

                    <div
                      style={{
                        fontSize: 20,
                        fontWeight: 700,
                        marginTop: 4
                      }}
                    >
                      {item.v}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tabel */}
              <div
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0',
                  padding: 20
                }}
              >
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse'
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        borderBottom: '1px solid #e2e8f0',
                        color: '#64748b',
                        fontSize: 12
                      }}
                    >
                      <th style={{ textAlign: 'left', padding: 12 }}>
                        TANGGAL
                      </th>
                      <th style={{ textAlign: 'right', padding: 12 }}>
                        PREDIKSI
                      </th>
                      <th style={{ textAlign: 'right', padding: 12 }}>
                        RETURN
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {reportDetail.forecasts.map(
                      (f: any, i: number) => (
                        <tr
                          key={i}
                          style={{
                            borderBottom: '1px solid #f8fafc'
                          }}
                        >
                          <td
                            style={{
                              padding: 12,
                              fontSize: 13
                            }}
                          >
                            {f.date}
                          </td>

                          <td
                            style={{
                              padding: 12,
                              textAlign: 'right',
                              fontWeight: 600
                            }}
                          >
                            ${f.forecast.toFixed(2)}
                          </td>

                          <td
                            style={{
                              padding: 12,
                              textAlign: 'right',
                              color:
                                f.pred_ret >= 0
                                  ? '#16a34a'
                                  : '#dc2626'
                            }}
                          >
                            {(f.pred_ret * 100).toFixed(2)}%
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div
              style={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#94a3b8'
              }}
            >
              Pilih laporan dari daftar untuk melihat detail.
            </div>
          )}
        </div>
      </main>
    </div>

  )
}