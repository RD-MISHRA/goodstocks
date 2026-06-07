export interface PriceTick {
  symbol: string;
  name: string;
  price: number;
  open: number;
  high: number;
  low: number;
  change: number;
  changePct: number;
  volume: number;
  bid: number;
  ask: number;
  sector: string;
  session: string;
  timestamp: number;
}

export interface SessionStatus {
  session: string;
  description: string;
  ist: string;
  isWeekend: boolean;
  isHoliday: boolean;
  multiplier: number;
}

export interface Candle {
  symbol: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  timestamp: number;
}
