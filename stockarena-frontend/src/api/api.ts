// REST base URL. Defaults to the same host as the websocket; override with
// VITE_API_URL for deployed environments.
export const API_BASE =
  import.meta.env.VITE_API_URL || import.meta.env.VITE_WS_URL || 'http://localhost:4000';

export interface DailyCandle {
  symbol: string;
  trading_day: string; // 'YYYY-MM-DD'
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function fetchDailyHistory(symbol: string): Promise<DailyCandle[]> {
  const res = await fetch(`${API_BASE}/api/daily-history/${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`history request failed: ${res.status}`);
  const data = (await res.json()) as { symbol: string; candles: DailyCandle[] };
  return data.candles;
}
