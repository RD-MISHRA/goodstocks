import { useState, useMemo, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import { usePriceStore } from './store/priceStore';
import { TickerBar } from './components/TickerBar';
import { SessionBadge } from './components/SessionBadge';
import { IndexCard } from './components/IndexCard';
import { StockTable, type SortColumn } from './components/StockTable';
import type { PriceTick } from './types';

const SECTORS = ['All', 'Banking', 'IT', 'Energy', 'FMCG', 'Auto', 'Finance',
                 'Pharma', 'Metals', 'Telecom', 'Consumer', 'Cement', 'Infra', 'Insurance', 'Others'];

// NIFTY weights
const NIFTY_WEIGHTS: Record<string, number> = {
  HDFCBANK: 0.13, RELIANCE: 0.10, ICICIBANK: 0.08, INFY: 0.06, TCS: 0.05,
  HINDUNILVR: 0.03, SBIN: 0.03, BAJFINANCE: 0.03, BHARTIARTL: 0.03, KOTAKBANK: 0.04,
};
const NIFTY_REST_WEIGHT = 0.42;
const NIFTY_BASE = 25000;

// SENSEX weights (top 10 similar stocks)
const SENSEX_WEIGHTS: Record<string, number> = {
  HDFCBANK: 0.14, RELIANCE: 0.11, ICICIBANK: 0.09, TCS: 0.06, INFY: 0.07,
  HINDUNILVR: 0.04, SBIN: 0.04, BAJFINANCE: 0.04, BHARTIARTL: 0.04, KOTAKBANK: 0.05,
};
const SENSEX_REST_WEIGHT = 0.42;
const SENSEX_BASE = 82500;

function calcIndex(prices: Record<string, PriceTick>, weights: Record<string, number>, restWeight: number, base: number) {
  const priceArr = Object.values(prices);
  if (priceArr.length === 0) return { value: base, change: 0, changePct: 0 };

  const topSymbols = Object.keys(weights);
  const restSymbols = priceArr.map(t => t.symbol).filter(s => !topSymbols.includes(s));
  const restWeightEach = restSymbols.length > 0 ? restWeight / restSymbols.length : 0;

  let weightedSum = 0;

  for (const sym of topSymbols) {
    const tick = prices[sym];
    if (tick && tick.open > 0) {
      weightedSum += weights[sym] * (tick.price / tick.open);
    } else {
      weightedSum += weights[sym];
    }
  }

  for (const sym of restSymbols) {
    const tick = prices[sym];
    if (tick && tick.open > 0) {
      weightedSum += restWeightEach * (tick.price / tick.open);
    } else {
      weightedSum += restWeightEach;
    }
  }

  const value = Math.round(weightedSum * base);
  const change = value - base;
  const changePct = Math.round(((change / base) * 100) * 100) / 100;
  return { value, change, changePct };
}

function sortStocks(stocks: PriceTick[], col: SortColumn, dir: 'asc' | 'desc'): PriceTick[] {
  const sorted = [...stocks].sort((a, b) => {
    let av: number | string = 0, bv: number | string = 0;
    switch (col) {
      case 'symbol':    av = a.symbol;    bv = b.symbol;    break;
      case 'price':     av = a.price;     bv = b.price;     break;
      case 'change':    av = a.change;    bv = b.change;    break;
      case 'changePct': av = a.changePct; bv = b.changePct; break;
      case 'high':      av = a.high;      bv = b.high;      break;
      case 'low':       av = a.low;       bv = b.low;       break;
      case 'volume':    av = a.volume;    bv = b.volume;    break;
    }
    if (av < bv) return dir === 'asc' ? -1 : 1;
    if (av > bv) return dir === 'asc' ? 1 : -1;
    return 0;
  });
  return sorted;
}

export default function App() {
  const { connected } = useSocket();
  const prices = usePriceStore((s) => s.prices);
  const [selectedSector, setSelectedSector] = useState('All');
  const [sortColumn, setSortColumn] = useState<SortColumn>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [ist, setIst] = useState('');

  // Update IST clock every second
  useEffect(() => {
    function update() {
      const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
      const hh = String(now.getUTCHours()).padStart(2, '0');
      const mm = String(now.getUTCMinutes()).padStart(2, '0');
      const ss = String(now.getUTCSeconds()).padStart(2, '0');
      setIst(`${hh}:${mm}:${ss} IST`);
    }
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, []);

  const nifty = useMemo(() => calcIndex(prices, NIFTY_WEIGHTS, NIFTY_REST_WEIGHT, NIFTY_BASE), [prices]);
  const sensex = useMemo(() => calcIndex(prices, SENSEX_WEIGHTS, SENSEX_REST_WEIGHT, SENSEX_BASE), [prices]);

  const handleSort = (col: SortColumn) => {
    if (sortColumn === col) {
      setSortDirection((d) => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(col);
      setSortDirection('asc');
    }
  };

  const filteredStocks = useMemo(() => {
    let arr = Object.values(prices);

    if (selectedSector !== 'All') {
      arr = arr.filter((t) => t.sector === selectedSector);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toUpperCase();
      arr = arr.filter((t) =>
        t.symbol.toUpperCase().includes(q) || t.name.toUpperCase().includes(q)
      );
    }

    return sortStocks(arr, sortColumn, sortDirection);
  }, [prices, selectedSector, searchQuery, sortColumn, sortDirection]);

  return (
    <div style={{ background: '#0a0d12', minHeight: '100vh', color: '#e8edf5' }}>
      {/* Ticker bar */}
      <TickerBar />

      {/* Header */}
      <div style={{
        position: 'fixed',
        top: 36,
        left: 0,
        right: 0,
        zIndex: 40,
        background: '#0a0d12',
        borderBottom: '1px solid #1e2a3a',
        padding: '0 24px',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        gap: 24,
      }}>
        {/* Logo */}
        <div style={{ fontWeight: 800, fontSize: 20, letterSpacing: '-0.5px', color: '#e8edf5', flexShrink: 0 }}>
          Stock<span style={{ color: '#00e5a0' }}>Arena</span>
        </div>

        {/* Session badge - center */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <SessionBadge ist={ist} />
        </div>

        {/* Search */}
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search symbol or company..."
          style={{
            background: '#111620',
            border: '1px solid #1e2a3a',
            borderRadius: 8,
            padding: '6px 12px',
            color: '#e8edf5',
            fontSize: 13,
            outline: 'none',
            width: 220,
          }}
        />

        {/* Connection status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%',
            background: connected ? '#00e5a0' : '#ff4d6d',
            display: 'inline-block',
          }} />
          <span style={{ fontSize: 11, color: '#7a8499' }}>{connected ? 'LIVE' : 'OFFLINE'}</span>
        </div>
      </div>

      {/* Main content — offset for fixed bars */}
      <div style={{ paddingTop: 36 + 56, paddingBottom: 32 }}>

        {/* Index cards */}
        <div style={{ display: 'flex', gap: 16, padding: '20px 24px', flexWrap: 'wrap' }}>
          <IndexCard name="NIFTY 50" value={nifty.value} change={nifty.change} changePct={nifty.changePct} />
          <IndexCard name="SENSEX" value={sensex.value} change={sensex.change} changePct={sensex.changePct} />
        </div>

        {/* Sector filter tabs */}
        <div style={{
          display: 'flex',
          gap: 8,
          padding: '0 24px 16px',
          overflowX: 'auto',
          flexWrap: 'nowrap',
        }}>
          {SECTORS.map((sector) => (
            <button
              key={sector}
              onClick={() => setSelectedSector(sector)}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: selectedSector === sector ? '#00e5a0' : '#111620',
                color: selectedSector === sector ? '#0a0d12' : '#7a8499',
                transition: 'background 0.15s',
              }}
            >
              {sector}
            </button>
          ))}
        </div>

        {/* Stock count */}
        <div style={{ padding: '0 24px 8px', color: '#7a8499', fontSize: 12 }}>
          {filteredStocks.length} stocks
        </div>

        {/* Stock table */}
        <div style={{ padding: '0 24px' }}>
          <StockTable
            stocks={filteredStocks}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={handleSort}
          />
        </div>
      </div>
    </div>
  );
}
