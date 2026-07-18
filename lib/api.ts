import { getAuthHeader } from "./auth"

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

// ── Types ──────────────────────────────────────────────────────────────
export interface HealthResponse {
  status: string
  data_loaded: boolean
  model_trained: boolean
  n_features: number
  date_range: string | null
  last_close: number | null
}

export interface DataSummary {
  rows: number
  date_start: string
  date_end: string
  price_min: number
  price_max: number
  price_last: number
  n_features: number | null
}

export interface OHLCRow {
  date: string; open: number; high: number
  low: number; close: number; volume: number
}

export interface PriceMetrics { mae: number; rmse: number; mape: number; r2: number }
export interface ReturnMetrics { rmse: number; r2: number }

export interface ModelMetrics {
  price_metrics: PriceMetrics
  return_metrics: ReturnMetrics
  best_iteration: number
  n_test_rows: number
  train_rows: number
  train_end_date: string
}

export interface TrainRequest {
  train_end_date?: string
  params?: Record<string, number>
}

export interface TrainResponse {
  message: string
  best_iteration: number
  n_train_rows: number
  n_test_rows: number
  n_features: number
  price_metrics: PriceMetrics
  return_metrics: ReturnMetrics
}

export interface FeatureImportance { feature: string; importance: number }

export interface ForecastDay {
  step: number; date: string; forecast: number
  ci_lower: number; ci_upper: number; pred_ret: number
}

export interface ForecastResponse {
  current_price: number;
  current_date: string;
  forecasts: Array<{
    step: number;
    date: string;
    forecast: number;
    ci_lower: number;
    ci_upper: number;
    pred_ret: number;
  }>;
  // Tambahkan blok metrics di bawah ini
  metrics?: {
    rmse: number;
    mae: number;
  };
}

// ── Helpers ────────────────────────────────────────────────────────────
async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  return res.json()
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text()}`)
  return res.json()
}

// ── API surface ────────────────────────────────────────────────────────
export const api = {
  health: () => get<HealthResponse>('/health'),
  dataSummary: () => get<DataSummary>('/data/summary'),
  ohlc: (n = 90) => get<OHLCRow[]>(`/data/ohlc?n=${n}`),

  uploadCsv: async (file: File) => {
    const form = new FormData()
    form.append('file', file)
    const res = await fetch(`${BASE}/data/upload`, { method: 'POST', body: form })
    if (!res.ok) throw new Error(`Upload ${res.status}: ${await res.text()}`)
    return res.json() as Promise<{ message: string }>
  },

  trainModel: (req: TrainRequest = {}) => post<TrainResponse>('/model/train', req),
  metrics: () => get<ModelMetrics>('/model/metrics'),
  featureImportance: (topN = 15) => get<FeatureImportance[]>(`/model/feature-importance?top_n=${topN}`),
  forecast: (nDays = 7, seed = 42, startDate?: string) => {
    const params = new URLSearchParams({
      n_days: nDays.toString(),
      seed: seed.toString(),
      ...(startDate && { start_date: startDate }),
    })
    return get<ForecastResponse>(`/forecast?${params}`)
  },
}
