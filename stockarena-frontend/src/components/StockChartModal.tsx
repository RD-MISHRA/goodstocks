import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createChart,
  ColorType,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
} from 'lightweight-charts';
import { usePriceStore } from '../store/priceStore';
import { fetchDailyHistory, type DailyCandle } from '../api/api';
import { socket } from '../socket/socket';
import { formatINR, formatVolume } from '../utils/formatters';
import { colors, mono } from '../theme';
import type { Candle } from '../types';

interface Props {
  symbol: string;
  onClose: () => void;
}

type ChartType = 'area' | 'candle';
type Timeframe = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y';

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '3M', '6M', '1Y'];
// number of trading days each timeframe shows from the daily series
const TF_DAYS: Record<Exclude<Timeframe, '1D'>, number> = {
  '1W': 5, '1M': 22, '3M': 66, '6M': 126, '1Y': 999,
};

const UP = colors.up;
const DOWN = colors.down;

export function StockChartModal({ symbol, onClose }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | ISeriesApi<'Candlestick'> | null>(null);
  const lastTimeRef = useRef<string | number | null>(null);

  const [chartType, setChartType] = useState<ChartType>('area');
  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [daily, setDaily] = useState<DailyCandle[]>([]);
  const [intraday, setIntraday] = useState<Candle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const tick = usePriceStore((s) => s.prices[symbol]);
  const name = tick?.name ?? symbol;

  // Load the daily history once.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchDailyHistory(symbol)
      .then((candles) => {
        if (cancelled) return;
        if (candles.length === 0) setError('No history yet. Run the backfill to populate daily candles.');
        setDaily(candles);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Failed to load history');
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [symbol]);

  // Load intraday (1-minute) candles from the socket when 1D is selected.
  useEffect(() => {
    if (timeframe !== '1D') return;
    socket.emit('get_history', { symbol, limit: 100 });
    const handler = (data: { symbol: string; candles: Candle[] }) => {
      if (data.symbol === symbol) setIntraday(data.candles);
    };
    socket.on('history', handler);
    return () => { socket.off('history', handler); };
  }, [symbol, timeframe]);

  // The rows currently visible for the selected timeframe.
  const view = useMemo(() => {
    if (timeframe === '1D') {
      return intraday.map((c) => ({
        time: Math.floor(c.timestamp / 1000),
        open: c.open, high: c.high, low: c.low, close: c.close,
      }));
    }
    const sliced = daily.slice(-TF_DAYS[timeframe]);
    return sliced.map((c) => ({
      time: c.trading_day,
      open: c.open, high: c.high, low: c.low, close: c.close,
    }));
  }, [timeframe, daily, intraday]);

  // Range change (first→last) shown next to the timeframe, Groww-style.
  const rangeChange = useMemo(() => {
    if (view.length < 2) return null;
    const first = view[0].close;
    const last = tick && timeframe !== '1D' ? tick.price : view[view.length - 1].close;
    const abs = last - first;
    const pct = first > 0 ? (abs / first) * 100 : 0;
    return { abs, pct, positive: abs >= 0 };
  }, [view, tick, timeframe]);

  const rangeColor = rangeChange ? (rangeChange.positive ? UP : DOWN) : colors.textMuted;

  // Build the chart + series for the current type/timeframe.
  useEffect(() => {
    if (!containerRef.current || view.length === 0) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      layout: { background: { type: ColorType.Solid, color: colors.surface }, textColor: colors.textMuted },
      grid: { vertLines: { color: colors.grid }, horzLines: { color: colors.grid } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: colors.border },
      timeScale: { borderColor: colors.border, timeVisible: timeframe === '1D' },
    });
    chartRef.current = chart;

    if (chartType === 'candle') {
      const s = chart.addCandlestickSeries({
        upColor: UP, downColor: DOWN, borderUpColor: UP, borderDownColor: DOWN, wickUpColor: UP, wickDownColor: DOWN,
      });
      s.setData(view.map((d) => ({ time: d.time as any, open: d.open, high: d.high, low: d.low, close: d.close })));
      seriesRef.current = s;
    } else {
      const lineColor = rangeChange && !rangeChange.positive ? DOWN : UP;
      const s = chart.addAreaSeries({
        lineColor,
        topColor: rangeChange && !rangeChange.positive ? 'rgba(235,91,60,0.22)' : 'rgba(0,179,134,0.22)',
        bottomColor: 'rgba(0,0,0,0)',
        lineWidth: 2,
      });
      s.setData(view.map((d) => ({ time: d.time as any, value: d.close })));
      seriesRef.current = s;
    }

    lastTimeRef.current = view[view.length - 1].time;
    chart.timeScale().fitContent();

    const onResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
      }
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [chartType, view, timeframe, rangeChange]);

  // Live-update the last (today) bar from the price stream — daily views only.
  useEffect(() => {
    if (!tick || !seriesRef.current || lastTimeRef.current === null || timeframe === '1D') return;
    const time = lastTimeRef.current as any;
    if (chartType === 'candle') {
      (seriesRef.current as ISeriesApi<'Candlestick'>).update({
        time, open: tick.open, high: tick.high, low: tick.low, close: tick.price,
      });
    } else {
      (seriesRef.current as ISeriesApi<'Area'>).update({ time, value: tick.price });
    }
  }, [tick, chartType, timeframe]);

  // ---- Performance stats (Groww "Performance" panel) ----
  const stats = useMemo(() => {
    if (daily.length === 0) return null;
    const prevClose = daily.length >= 2 ? daily[daily.length - 2].close : daily[0].open;
    const wkLow = Math.min(...daily.map((c) => c.low));
    const wkHigh = Math.max(...daily.map((c) => c.high));
    return {
      todayLow: tick?.low, todayHigh: tick?.high, open: tick?.open,
      prevClose, volume: tick?.volume, wkLow, wkHigh,
      lowerCircuit: prevClose * 0.9, upperCircuit: prevClose * 1.1,
    };
  }, [daily, tick]);

  const changeColor = (tick?.change ?? 0) >= 0 ? UP : DOWN;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(20,20,30,0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16,
          width: 'min(1000px, 96vw)', height: 'min(720px, 92vh)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          boxShadow: '0 16px 48px rgba(16,24,40,0.22)',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ color: colors.textMuted, fontSize: 12, fontFamily: mono }}>{symbol} · NSE</div>
            <div style={{ color: colors.text, fontSize: 17, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
            {tick && (
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                <span style={{ fontSize: 20, fontWeight: 700, color: colors.text, fontFamily: mono }}>{formatINR(tick.price)}</span>
                {rangeChange && (
                  <span style={{ fontSize: 13, color: rangeColor, fontFamily: mono }}>
                    {rangeChange.positive ? '+' : ''}{rangeChange.abs.toFixed(2)} ({rangeChange.positive ? '+' : ''}{rangeChange.pct.toFixed(2)}%) {timeframe}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Chart-type toggle */}
          <button
            onClick={() => setChartType((t) => (t === 'area' ? 'candle' : 'area'))}
            style={{
              background: colors.surface, border: `1px solid ${colors.borderStrong}`, borderRadius: 20,
              color: colors.text, cursor: 'pointer', fontSize: 12, fontWeight: 600, padding: '6px 12px', flexShrink: 0,
            }}
          >
            {chartType === 'area' ? '📈 Line' : '📊 Candles'}
          </button>

          <button
            onClick={onClose}
            style={{ background: colors.surfaceAlt, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.textMuted, cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '4px 10px', flexShrink: 0 }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {/* Chart */}
          <div style={{ position: 'relative', height: 320, margin: '4px 0' }}>
            <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
            {(loading || error || view.length === 0) && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: error ? DOWN : colors.textMuted, fontSize: 13, pointerEvents: 'none', padding: 24, textAlign: 'center' }}>
                {error || (loading ? 'Loading chart…' : timeframe === '1D' ? 'Not enough intraday data yet — try 1W.' : 'No data.')}
              </div>
            )}
          </div>

          {/* Timeframe tabs */}
          <div style={{ display: 'flex', gap: 6, padding: '4px 16px 12px', flexWrap: 'wrap', borderBottom: `1px solid ${colors.border}` }}>
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                style={{
                  width: 44, padding: '6px 0', borderRadius: 16,
                  border: `1px solid ${timeframe === tf ? colors.text : colors.border}`,
                  background: timeframe === tf ? colors.text : colors.surface,
                  color: timeframe === tf ? '#fff' : colors.textMuted,
                  cursor: 'pointer', fontSize: 12, fontWeight: 600,
                }}
              >
                {tf}
              </button>
            ))}
          </div>

          {/* Performance panel */}
          {stats && (
            <div style={{ padding: '16px 20px 24px' }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: colors.text, marginBottom: 14 }}>Performance</div>

              {/* today low/high bar */}
              <StatRange label="Today's low" left={stats.todayLow} label2="Today's high" right={stats.todayHigh} price={tick?.price} />
              <StatRange label="52 week low" left={stats.wkLow} label2="52 week high" right={stats.wkHigh} price={tick?.price} />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px 20px', marginTop: 18 }}>
                <Stat label="Open price" value={stats.open != null ? formatINR(stats.open) : '—'} />
                <Stat label="Previous close" value={formatINR(stats.prevClose)} />
                <Stat label="Live volume" value={stats.volume != null ? formatVolume(stats.volume) : '—'} />
                <Stat label="Lower circuit" value={formatINR(stats.lowerCircuit)} />
                <Stat label="Upper circuit" value={formatINR(stats.upperCircuit)} />
                {tick && <Stat label="Day change" value={`${tick.change >= 0 ? '+' : ''}${tick.change.toFixed(2)}`} color={changeColor} />}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: color ?? colors.text, fontFamily: mono }}>{value}</div>
    </div>
  );
}

// A low—high bar with the current price positioned along it (Groww style).
function StatRange({ label, left, label2, right, price }: { label: string; left?: number; label2: string; right?: number; price?: number }) {
  const lo = left ?? 0, hi = right ?? 0, p = price ?? lo;
  const pct = hi > lo ? Math.max(0, Math.min(100, ((p - lo) / (hi - lo)) * 100)) : 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ height: 4, borderRadius: 2, background: colors.chipBg, position: 'relative', margin: '6px 0' }}>
        <div style={{ position: 'absolute', top: -3, left: `calc(${pct}% - 5px)`, width: 10, height: 10, borderRadius: '50%', background: colors.text }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
        <span style={{ color: colors.textMuted }}>{label} <b style={{ color: colors.text, fontFamily: mono }}>{left != null ? formatINR(left) : '—'}</b></span>
        <span style={{ color: colors.textMuted }}>{label2} <b style={{ color: colors.text, fontFamily: mono }}>{right != null ? formatINR(right) : '—'}</b></span>
      </div>
    </div>
  );
}
