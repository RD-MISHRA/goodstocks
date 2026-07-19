import { usePriceStore } from '../store/priceStore';
import { colors, mono } from '../theme';

const SESSION_CONFIG: Record<string, { dot: string; label: string; pulse: boolean }> = {
  INDIAN_PRIME:    { dot: '#06a37a', label: 'MARKET OPEN',   pulse: true  },
  PRE_MARKET:      { dot: '#f59e0b', label: 'PRE-MARKET',    pulse: false },
  INDIAN_EXTENDED: { dot: '#7a8499', label: 'AFTER HOURS',   pulse: false },
  NIGHT_ARENA:     { dot: '#a855f7', label: 'NIGHT ARENA',   pulse: false },
  WEEKEND_TURBO:   { dot: '#0ea5e9', label: 'WEEKEND TURBO', pulse: false },
};

export function SessionBadge({ ist }: { ist?: string }) {
  const session = usePriceStore((s) => s.session);
  const config = SESSION_CONFIG[session] || SESSION_CONFIG['INDIAN_EXTENDED'];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: config.dot,
          display: 'inline-block',
          animation: config.pulse ? 'pulse-dot 1.5s ease-in-out infinite' : 'none',
          flexShrink: 0,
        }}
      />
      <span style={{
        fontSize: 11,
        letterSpacing: '1px',
        fontWeight: 600,
        textTransform: 'uppercase',
        color: config.dot,
      }}>
        {config.label}
      </span>
      {ist && (
        <span style={{ fontSize: 11, color: colors.textMuted, fontFamily: mono, whiteSpace: 'nowrap' }}>
          {ist}
        </span>
      )}
    </div>
  );
}
