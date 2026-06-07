import { create } from 'zustand';
import type { PriceTick } from '../types';

interface PriceStore {
  prices: Record<string, PriceTick>;
  session: string;
  connected: boolean;
  lastUpdated: number;

  setPricesBatch: (data: { prices: Record<string, PriceTick>; session: string; ts: number }) => void;
  setConnected: (v: boolean) => void;
  getPrice: (symbol: string) => PriceTick | null;
  getSortedByChangePct: (dir: 'asc' | 'desc') => PriceTick[];
  getGainers: (n: number) => PriceTick[];
  getLosers: (n: number) => PriceTick[];
  filterBySector: (sector: string) => PriceTick[];
}

export const usePriceStore = create<PriceStore>((set, get) => ({
  prices: {},
  session: '',
  connected: false,
  lastUpdated: 0,

  setPricesBatch(data) {
    set({ prices: data.prices, session: data.session, lastUpdated: data.ts });
  },

  setConnected(v) {
    set({ connected: v });
  },

  getPrice(symbol) {
    return get().prices[symbol] ?? null;
  },

  getSortedByChangePct(dir) {
    const arr = Object.values(get().prices);
    return arr.sort((a, b) => dir === 'asc' ? a.changePct - b.changePct : b.changePct - a.changePct);
  },

  getGainers(n) {
    return get().getSortedByChangePct('desc').slice(0, n);
  },

  getLosers(n) {
    return get().getSortedByChangePct('asc').slice(0, n);
  },

  filterBySector(sector) {
    const arr = Object.values(get().prices);
    if (sector === 'All') return arr;
    return arr.filter((t) => t.sector === sector);
  },
}));
