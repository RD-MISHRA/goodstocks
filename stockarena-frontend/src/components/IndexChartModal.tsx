import { useEffect, useMemo, useRef, useState } from 'react';
import {
  createChart,
  ColorType,
  CrosshairMode,
  type IChartApi,
  type ISeriesApi,
} from 'lightweight-charts';
import { usePriceStore } from '../store/priceStore';
import { fetchDailyHistory } from '../api/api';
import { colors, mono } from '../theme';

interface Props {
  name: string;
  weights: Record<string, number>;
  base: number;
  onClose: () => void;
}

type Timeframe = '1W' | '1M' | '3M' | '6M' | '1Y';
const TIMEFRAMES: Timeframe[] = ['1W', '1M', '3M', '6M', '1Y'];
const TF_DAYS: Record<Timeframe, number> = { '1W': 5, '1M': 22, '3M': 66, '6M': 126, '1Y': 999 };

const UP = colors.up;
const DOWN = colors.down;

interface DayLevel { time: string; value: number; }

export function IndexChartModal({ name, weights, base, onClose }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Area'> | null>(null);

  const [timeframe, setTimeframe] = useState<Timeframe>('1M');
  const [series, setSeries] = useState<DayLevel[]>([]);
  const [baselines, setBaselines] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const prices = usePriceStore((s) => s.prices);

  const symbols = useMemo(() => Object.keys(weights), [weights]);
  const totalWeight = useMemo(() => Object.values(weights).reduce((a, b) => a + b, 0), [weights]);

  // Fetch the constituents' daily history once and compute the index level per day.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all(symbols.map((sym) => fetchDailyHistory(sym).then((c) => ({ sym, c })).catch(() => ({ sym, c: [] }))))
      .then((results) => {
        if (cancelled) return;
        const withData = results.filter((r) => r.c.length > 0);
        if (withData.length === 0) {
          setError('No history yet. Run the backfill to populate daily candles.');
          setSeries([]);
          setLoading(false);
          return;
        }

        // First-day close per symbol = baseline for cumulative growth.
        const base0: Record<string, number> = {};
        for (const { sym, c } of withData) base0[sym] = c[0].close;

        // Use the shortest common length so all series align by index.
        const days = withData.reduce<string[]>((acc, r) => {
          const list = r.c.map((x) => x.trading_day);
          return acc.length === 0 || list.length < acc.length ? list : acc;
        }, []);

        const closeByDay: Record<string, Record<string, number>> = {};
        for (const { sym, c } of withData) {
          const m: Record<string, number> = {};
          for (const x of c) m[x.trading_day] = x.close;
          closeByDay[sym] = m;
        }

        const levels: DayLevel[] = days.map((day) => {
          let sum = 0;
          for (const { sym } of withData) {
            const close = closeByDay[sym][day];
            const w = weights[sym];
            if (close != null && base0[sym] > 0) sum += w * (close / base0[sym]);
          }
          return { time: day, value: Math.round((base * sum) / totalWeight) };
        });

        setBaselines(base0);
        setSeries(levels);
        setLoading(false);
      });

    return () => { cancelled = true; };
  }, [symbols, weights, base, totalWeight]);

  // Current live level from streaming prices (falls back to last close).
  const liveLevel = useMemo(() => {
    if (series.length === 0 || Object.keys(baselines).length === 0) return null;
    let sum = 0;
    for (const sym of symbols) {
      const b0 = baselines[sym];
      if (!b0) continue;
      const px = prices[sym]?.price;
      if (px != null) sum += weights[sym] * (px / b0);
    }
    return Math.round((base * sum) / totalWeight);
  }, [series, baselines, prices, symbols, weights, base, totalWeight]);

  // Rows for the selected timeframe (with the live level replacing the last point).
  const view = useMemo(() => {
    const sliced = series.slice(-TF_DAYS[timeframe]);
    if (sliced.length > 0 && liveLevel != null) {
      const copy = sliced.slice();
      copy[copy.length - 1] = { ...copy[copy.length - 1], value: liveLevel };
      return copy;
    }
    return sliced;
  }, [series, timeframe, liveLevel]);

  const rangeChange = useMemo(() => {
    if (view.length < 2) return null;
    const first = view[0].value;
    const last = view[view.length - 1].value;
    const abs = last - first;
    const pct = first > 0 ? (abs / first) * 100 : 0;
    return { abs, pct, positive: abs >= 0 };
  }, [view]);

  const rangeColor = rangeChange ? (rangeChange.positive ? UP : DOWN) : colors.textMuted;

  // Build/refresh the chart.
  useEffect(() => {
    if (!containerRef.current || view.length === 0) return;

    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      layout: { background: { type: ColorType.Solid, color: colors.surface }, textColor: colors.textMuted },
      grid: { vertLines: { color: colors.grid }, horzLines: { color: colors.grid } },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: colors.border },
      timeScale: { borderColor: colors.border },
    });
    chartRef.current = chart;

    const down = rangeChange && !rangeChange.positive;
    const s = chart.addAreaSeries({
      lineColor: down ? DOWN : UP,
      topColor: down ? 'rgba(235,91,60,0.22)' : 'rgba(0,179,134,0.22)',
      bottomColor: 'rgba(0,0,0,0)',
      lineWidth: 2,
    });
    s.setData(view.map((d) => ({ time: d.time as any, value: d.value })));
    seriesRef.current = s;
    chart.timeScale().fitContent();

    const onResize = () => {
      if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth, height: containerRef.current.clientHeight });
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [timeframe, series]); // eslint-disable-line react-hooks/exhaustive-deps

  // Live-update the last point without rebuilding the chart.
  useEffect(() => {
    if (!seriesRef.current || view.length === 0) return;
    const last = view[view.length - 1];
    seriesRef.current.update({ time: last.time as any, value: last.value });
  }, [view]);

  const current = liveLevel ?? (series.length ? series[series.length - 1].value : base);

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(20,20,30,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: colors.surface, border: `1px solid ${colors.border}`, borderRadius: 16, width: 'min(960px, 96vw)', height: 'min(600px, 90vh)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 16px 48px rgba(16,24,40,0.22)' }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 20px', borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: colors.textMuted, fontSize: 12, fontWeight: 600 }}>INDEX</div>
            <div style={{ color: colors.text, fontSize: 17, fontWeight: 700 }}>{name}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: colors.text, fontFamily: mono }}>
                {current.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
              {rangeChange && (
                <span style={{ fontSize: 13, color: rangeColor, fontFamily: mono }}>
                  {rangeChange.positive ? '+' : ''}{rangeChange.abs.toFixed(0)} ({rangeChange.positive ? '+' : ''}{rangeChange.pct.toFixed(2)}%) {timeframe}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ background: colors.surfaceAlt, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.textMuted, cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '4px 10px', flexShrink: 0 }}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Chart */}
        <div style={{ position: 'relative', flex: 1 }}>
          <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
          {(loading || error || view.length === 0) && (
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: error ? DOWN : colors.textMuted, fontSize: 13, pointerEvents: 'none', padding: 24, textAlign: 'center' }}>
              {error || (loading ? 'Loading chart…' : 'No data.')}
            </div>
          )}
        </div>

        {/* Timeframe tabs */}
        <div style={{ display: 'flex', gap: 6, padding: '10px 16px', flexWrap: 'wrap', borderTop: `1px solid ${colors.border}` }}>
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              style={{ width: 44, padding: '6px 0', borderRadius: 16, border: `1px solid ${timeframe === tf ? colors.text : colors.border}`, background: timeframe === tf ? colors.text : colors.surface, color: timeframe === tf ? '#fff' : colors.textMuted, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
