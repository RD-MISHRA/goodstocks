import { useState, useMemo, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import { useIsMobile } from './hooks/useIsMobile';
import { usePriceStore } from './store/priceStore';
import { TickerBar } from './components/TickerBar';
import { SessionBadge } from './components/SessionBadge';
import { IndexStat } from './components/IndexStat';
import { StockTable, type SortColumn } from './components/StockTable';
import { StockChartModal } from './components/StockChartModal';
import { IndexChartModal } from './components/IndexChartModal';
import { colors } from './theme';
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
  const isMobile = useIsMobile();
  const prices = usePriceStore((s) => s.prices);
  const [selectedSector, setSelectedSector] = useState('All');
  const [sortColumn, setSortColumn] = useState<SortColumn>('symbol');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [ist, setIst] = useState('');
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<'NIFTY' | 'SENSEX' | null>(null);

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

  // Groww-style "Top movers" quick tabs (each just drives the sort).
  const MOVERS: { key: string; label: string; col: SortColumn; dir: 'asc' | 'desc' }[] = [
    { key: 'gainers', label: 'Gainers',         col: 'changePct', dir: 'desc' },
    { key: 'losers',  label: 'Losers',          col: 'changePct', dir: 'asc'  },
    { key: 'volume',  label: 'Volume shockers', col: 'volume',    dir: 'desc' },
    { key: 'all',     label: 'All',             col: 'symbol',    dir: 'asc'  },
  ];
  const activeMover = MOVERS.find((m) => m.col === sortColumn && m.dir === sortDirection)?.key ?? '';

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

  const headerHeight = isMobile ? 96 : 56;
  const pad = isMobile ? 12 : 24;

  return (
    <div style={{ background: colors.pageBg, minHeight: '100vh', color: colors.text }}>
      {/* Ticker bar */}
      <TickerBar />

      {/* Header */}
      <div style={{
        position: 'fixed',
        top: 36,
        left: 0,
        right: 0,
        zIndex: 40,
        background: colors.surface,
        borderBottom: `1px solid ${colors.border}`,
        padding: isMobile ? `8px ${pad}px` : `0 ${pad}px`,
        height: headerHeight,
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'center',
        justifyContent: 'center',
        gap: isMobile ? 8 : 24,
      }}>
        {/* Top row: logo + session + status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 12 : 24, width: '100%' }}>
          {/* Logo */}
          <div style={{ fontWeight: 800, fontSize: isMobile ? 17 : 20, letterSpacing: '-0.5px', color: colors.text, flexShrink: 0 }}>
            Good<span style={{ color: colors.accent }}> Stocks</span>
          </div>

          {/* Session badge - center */}
          <div style={{ flex: 1, display: 'flex', justifyContent: 'center', overflow: 'hidden' }}>
            <SessionBadge ist={ist} />
          </div>

          {/* Search (desktop, inline) */}
          {!isMobile && (
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symbol or company..."
              style={{
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 8,
                padding: '6px 12px',
                color: colors.text,
                fontSize: 13,
                outline: 'none',
                width: 220,
              }}
            />
          )}

          {/* Connection status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: connected ? colors.up : colors.down,
              display: 'inline-block',
            }} />
            <span style={{ fontSize: 11, color: colors.textMuted }}>{connected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
        </div>

        {/* Search (mobile, full-width second row) */}
        {isMobile && (
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symbol or company..."
            style={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 8,
              padding: '8px 12px',
              color: colors.text,
              fontSize: 14,
              outline: 'none',
              width: '100%',
            }}
          />
        )}
      </div>

      {/* Main content — offset for fixed bars */}
      <div style={{ paddingTop: 36 + headerHeight, paddingBottom: 32, maxWidth: 1120, margin: '0 auto' }}>

        {/* Indices strip (Groww-style sub-header) */}
        <div style={{
          display: 'flex',
          gap: isMobile ? 20 : 36,
          padding: `${isMobile ? 12 : 16}px ${pad}px`,
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}>
          <IndexStat name="NIFTY 50" value={nifty.value} change={nifty.change} changePct={nifty.changePct} onClick={() => setSelectedIndex('NIFTY')} />
          <IndexStat name="SENSEX" value={sensex.value} change={sensex.change} changePct={sensex.changePct} onClick={() => setSelectedIndex('SENSEX')} />
        </div>

        {/* Top movers section */}
        <div style={{ padding: `${isMobile ? 6 : 10}px ${pad}px 0` }}>
          <div style={{ fontSize: isMobile ? 17 : 19, fontWeight: 700, color: colors.text, marginBottom: 14 }}>
            Top movers today
          </div>

          {/* Movers tabs + sector dropdown */}
          <div style={{
            display: 'flex',
            gap: 8,
            marginBottom: 14,
            alignItems: 'center',
            flexWrap: 'wrap',
          }}>
            {MOVERS.map((m) => (
              <button
                key={m.key}
                onClick={() => { setSortColumn(m.col); setSortDirection(m.dir); }}
                style={{
                  padding: '7px 16px',
                  borderRadius: 20,
                  border: `1px solid ${activeMover === m.key ? colors.text : colors.borderStrong}`,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  background: colors.surface,
                  color: activeMover === m.key ? colors.text : colors.textMuted,
                }}
              >
                {m.label}
              </button>
            ))}

            <div style={{ flex: 1 }} />

            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              style={{
                padding: '7px 12px',
                borderRadius: 20,
                border: `1px solid ${colors.borderStrong}`,
                background: colors.surface,
                color: colors.text,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {SECTORS.map((sector) => (
                <option key={sector} value={sector}>{sector === 'All' ? 'All sectors' : sector}</option>
              ))}
            </select>
          </div>

          {/* Stock table */}
          <StockTable
            stocks={filteredStocks}
            sortColumn={sortColumn}
            sortDirection={sortDirection}
            onSort={handleSort}
            onSelect={setSelectedSymbol}
          />

          <div style={{ padding: '10px 2px', color: colors.textMuted, fontSize: 12 }}>
            {filteredStocks.length} stocks
          </div>
        </div>
      </div>

      {selectedSymbol && (
        <StockChartModal symbol={selectedSymbol} onClose={() => setSelectedSymbol(null)} />
      )}

      {selectedIndex === 'NIFTY' && (
        <IndexChartModal name="NIFTY 50" weights={NIFTY_WEIGHTS} base={NIFTY_BASE} onClose={() => setSelectedIndex(null)} />
      )}
      {selectedIndex === 'SENSEX' && (
        <IndexChartModal name="SENSEX" weights={SENSEX_WEIGHTS} base={SENSEX_BASE} onClose={() => setSelectedIndex(null)} />
      )}
    </div>
  );
}
