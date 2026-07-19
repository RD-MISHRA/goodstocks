import { formatChangePct } from '../utils/formatters';
import { colors, mono } from '../theme';

interface Props {
  name: string;
  value: number;
  change: number;
  changePct: number;
  onClick?: () => void;
}

// Compact index readout for the Groww-style indices strip.
export function IndexStat({ name, value, change, changePct, onClick }: Props) {
  const color = change >= 0 ? colors.up : colors.down;

  return (
    <div onClick={onClick} style={{ flexShrink: 0, cursor: onClick ? 'pointer' : 'default' }}>
      <div style={{ fontSize: 12, color: colors.textMuted, fontWeight: 600, marginBottom: 3 }}>
        {name}
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: colors.text, fontFamily: mono }}>
          {value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
        </span>
        <span style={{ fontSize: 13, color, fontFamily: mono }}>
          {change >= 0 ? '+' : ''}{change.toFixed(2)} ({formatChangePct(changePct)})
        </span>
      </div>
    </div>
  );
}
