import { usePriceStore } from '../store/priceStore';
import { formatChangePct } from '../utils/formatters';
import { colors, mono } from '../theme';

export function TickerBar() {
  const prices = usePriceStore((s) => s.prices);
  const ticks = Object.values(prices);

  if (ticks.length === 0) return (
    <div style={{ height: 36, background: colors.surface, borderBottom: `1px solid ${colors.border}` }} />
  );

  const items = [...ticks, ...ticks]; // duplicate for seamless scroll

  return (
    <div
      style={{
        height: 36,
        background: colors.surface,
        borderBottom: `1px solid ${colors.border}`,
        overflow: 'hidden',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div className="ticker-track">
        {items.map((tick, i) => {
          const color = tick.changePct > 0 ? colors.up : tick.changePct < 0 ? colors.down : colors.textMuted;
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0 12px' }}>
              <span style={{ color: colors.text, fontFamily: mono, fontSize: 12, fontWeight: 600 }}>
                {tick.symbol}
              </span>
              <span style={{ color, fontFamily: mono, fontSize: 12 }}>
                ₹{tick.price.toFixed(2)} {formatChangePct(tick.changePct)}
              </span>
              <span style={{ color: colors.border, fontSize: 12 }}>|</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
