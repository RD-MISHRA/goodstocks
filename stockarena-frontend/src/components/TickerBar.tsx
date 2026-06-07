import { usePriceStore } from '../store/priceStore';
import { formatChangePct } from '../utils/formatters';

export function TickerBar() {
  const prices = usePriceStore((s) => s.prices);
  const ticks = Object.values(prices);

  if (ticks.length === 0) return (
    <div style={{ height: 36, background: '#111620', borderBottom: '1px solid #1e2a3a' }} />
  );

  const items = [...ticks, ...ticks]; // duplicate for seamless scroll

  return (
    <div
      style={{
        height: 36,
        background: '#111620',
        borderBottom: '1px solid #1e2a3a',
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
          const color = tick.changePct > 0 ? '#00e5a0' : tick.changePct < 0 ? '#ff4d6d' : '#7a8499';
          return (
            <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0 12px' }}>
              <span style={{ color: '#e8edf5', fontFamily: '"JetBrains Mono", monospace', fontSize: 12, fontWeight: 600 }}>
                {tick.symbol}
              </span>
              <span style={{ color, fontFamily: '"JetBrains Mono", monospace', fontSize: 12 }}>
                ₹{tick.price.toFixed(2)} {formatChangePct(tick.changePct)}
              </span>
              <span style={{ color: '#1e2a3a', fontSize: 12 }}>|</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
