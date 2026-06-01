'use client'

import { useEffect, useState, useCallback } from 'react'
import { api, ModelMetrics, TrainResponse, FeatureImportance } from '@/lib/api'

function Spinner() {
  return (
    <div className="animate-spin" style={{
      width: 18, height: 18, borderRadius: '50%',
      border: '2px solid rgba(212,175,55,0.2)',
      borderTopColor: '#d4af37', display: 'inline-block',
    }} />
  )
}

function MetricBox({ label, value, unit = '' }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="card" style={{ padding: '18px 20px', textAlign: 'center' }}>
      <div style={{ color: '#5a5a72', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{label}</div>
      <div style={{ color: '#d4af37', fontSize: 24, fontWeight: 700 }}>
        {typeof value === 'number' ? value.toLocaleString() : value}
        {unit && <span style={{ fontSize: 14, color: '#8b8b9a', marginLeft: 4 }}>{unit}</span>}
      </div>
    </div>
  )
}

export default function ModelPage() {
  const [metrics,    setMetrics]    = useState<ModelMetrics | null>(null)
  const [features,   setFeatures]   = useState<FeatureImportance[]>([])
  const [trainRes,   setTrainRes]   = useState<TrainResponse | null>(null)
  const [loading,    setLoading]    = useState(false)
  const [training,   setTraining]   = useState(false)
  const [error,      setError]      = useState<string | null>(null)
  const [trainError, setTrainError] = useState<string | null>(null)

  // Train form state
  const [splitDate, setSplitDate] = useState('2024-01-01')
  const [nEst,      setNEst]      = useState('2000')
  const [lr,        setLr]        = useState('0.01')

  const loadMetrics = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [m, f] = await Promise.all([api.metrics(), api.featureImportance(20)])
      setMetrics(m)
      setFeatures(f)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Gagal memuat metrics')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadMetrics() }, [loadMetrics])

  const handleTrain = async () => {
    setTraining(true)
    setTrainError(null)
    setTrainRes(null)
    try {
      const res = await api.trainModel({
        train_end_date: splitDate,
        params: { n_estimators: Number(nEst), learning_rate: Number(lr) },
      })
      setTrainRes(res)
      await loadMetrics()
    } catch (e: unknown) {
      setTrainError(e instanceof Error ? e.message : 'Training gagal')
    } finally {
      setTraining(false)
    }
  }

  const maxImp = features[0]?.importance ?? 1

  return (
    <div style={{ padding: '32px 36px', maxWidth: 1100 }}>
      <h1 className="text-gold-gradient" style={{ fontSize: 26, fontWeight: 700, margin: '0 0 6px' }}>
        Model XGBoost
      </h1>
      <p style={{ color: '#5a5a72', fontSize: 14, marginBottom: 32 }}>
        Training, evaluasi, dan analisis feature importance model prediksi harga emas.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24, alignItems: 'start' }}>
        {/* ── Train Form ── */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: '#d4af37', marginBottom: 20 }}>⚙ Train Model</div>

          <label style={{ display: 'block', marginBottom: 14 }}>
            <div style={{ color: '#8b8b9a', fontSize: 12, marginBottom: 6 }}>Train End Date</div>
            <input
              type="date"
              className="input-dark"
              value={splitDate}
              onChange={e => setSplitDate(e.target.value)}
            />
          </label>

          <label style={{ display: 'block', marginBottom: 14 }}>
            <div style={{ color: '#8b8b9a', fontSize: 12, marginBottom: 6 }}>n_estimators</div>
            <input
              type="number"
              className="input-dark"
              value={nEst}
              onChange={e => setNEst(e.target.value)}
              min={100} max={5000} step={100}
            />
          </label>

          <label style={{ display: 'block', marginBottom: 20 }}>
            <div style={{ color: '#8b8b9a', fontSize: 12, marginBottom: 6 }}>learning_rate</div>
            <input
              type="number"
              className="input-dark"
              value={lr}
              onChange={e => setLr(e.target.value)}
              min={0.001} max={0.5} step={0.001}
            />
          </label>

          <button className="btn-gold" onClick={handleTrain} disabled={training} style={{ width: '100%' }}>
            {training ? <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
              <Spinner /> Training…
            </span> : '▶  Train Model'}
          </button>

          {trainError && (
            <div style={{ marginTop: 12, color: '#ef4444', fontSize: 13, padding: '10px 14px', background: 'rgba(239,68,68,0.08)', borderRadius: 8 }}>
              {trainError}
            </div>
          )}

          {trainRes && (
            <div className="animate-fade-in" style={{ marginTop: 14, padding: '12px 14px', background: 'rgba(34,197,94,0.07)', borderRadius: 8, border: '1px solid rgba(34,197,94,0.2)' }}>
              <div style={{ color: '#22c55e', fontWeight: 600, fontSize: 13, marginBottom: 8 }}>✓ {trainRes.message}</div>
              <div style={{ fontSize: 12, color: '#8b8b9a', lineHeight: 1.8 }}>
                <div>Best iteration: <strong style={{ color: '#d4af37' }}>{trainRes.best_iteration}</strong></div>
                <div>Train rows: <strong style={{ color: '#d4af37' }}>{trainRes.n_train_rows.toLocaleString()}</strong></div>
                <div>Test rows: <strong style={{ color: '#d4af37' }}>{trainRes.n_test_rows.toLocaleString()}</strong></div>
                <div>Features: <strong style={{ color: '#d4af37' }}>{trainRes.n_features}</strong></div>
              </div>
            </div>
          )}
        </div>

        {/* ── Right column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Metrics */}
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#5a5a72', fontSize: 14 }}>
              <Spinner /> Memuat metrics…
            </div>
          ) : error ? (
            <div className="card" style={{ padding: 20, color: '#ef4444', fontSize: 13 }}>{error}</div>
          ) : metrics ? (
            <div className="animate-fade-in">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 15, color: '#f0ede8' }}>📊 Evaluation Metrics</div>
                <div style={{ fontSize: 12, color: '#5a5a72' }}>
                  Split: {metrics.train_end_date} · Test rows: {metrics.n_test_rows.toLocaleString()}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 14 }}>
                <MetricBox label="MAE"  value={`$${metrics.price_metrics.mae.toFixed(2)}`} />
                <MetricBox label="RMSE" value={`$${metrics.price_metrics.rmse.toFixed(2)}`} />
                <MetricBox label="MAPE" value={`${metrics.price_metrics.mape.toFixed(3)}%`} />
                <MetricBox label="R²"   value={metrics.price_metrics.r2.toFixed(4)} />
              </div>

              <div className="card" style={{ padding: '14px 18px', display: 'flex', gap: 24, fontSize: 13, flexWrap: 'wrap' }}>
                <div><span style={{ color: '#5a5a72' }}>Return RMSE: </span><span style={{ color: '#d4af37', fontWeight: 600, fontFamily: 'monospace' }}>{metrics.return_metrics.rmse.toFixed(6)}</span></div>
                <div><span style={{ color: '#5a5a72' }}>Return R²: </span><span style={{ color: '#d4af37', fontWeight: 600, fontFamily: 'monospace' }}>{metrics.return_metrics.r2.toFixed(4)}</span></div>
                <div><span style={{ color: '#5a5a72' }}>Best iteration: </span><span style={{ color: '#d4af37', fontWeight: 600 }}>{metrics.best_iteration}</span></div>
                <div><span style={{ color: '#5a5a72' }}>Train rows: </span><span style={{ color: '#d4af37', fontWeight: 600 }}>{metrics.train_rows.toLocaleString()}</span></div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 20, color: '#5a5a72', fontSize: 14 }}>
              Model belum ditraining. Klik ▶ Train Model untuk memulai.
            </div>
          )}

          {/* Feature Importance */}
          {features.length > 0 && (
            <div className="card animate-fade-in" style={{ padding: 24 }}>
              <div style={{ fontWeight: 600, fontSize: 15, color: '#f0ede8', marginBottom: 18 }}>
                🔍 Top Feature Importance
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {features.map((f, i) => (
                  <div key={f.feature} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 22, textAlign: 'right', color: '#3a3a50', fontSize: 11, fontFamily: 'monospace' }}>
                      {i + 1}
                    </div>
                    <div style={{ width: 160, fontSize: 12, color: '#8b8b9a', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {f.feature}
                    </div>
                    <div style={{ flex: 1, height: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${(f.importance / maxImp) * 100}%`,
                        background: `linear-gradient(90deg, #d4af37, #f0c040)`,
                        borderRadius: 4,
                        transition: 'width 0.4s ease',
                      }} />
                    </div>
                    <div style={{ width: 60, textAlign: 'right', fontSize: 11, color: '#d4af37', fontFamily: 'monospace' }}>
                      {f.importance.toFixed(4)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
