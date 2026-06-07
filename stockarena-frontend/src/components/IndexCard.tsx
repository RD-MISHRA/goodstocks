import { formatChangePct } from '../utils/formatters';

interface Props {
  name: string;
  value: number;
  change: number;
  changePct: number;
}

export function IndexCard({ name, value, change, changePct }: Props) {
  const isPositive = change >= 0;
  const color = isPositive ? '#00e5a0' : '#ff4d6d';

  return (
    <div style={{
      background: '#111620',
      border: '1px solid #1e2a3a',
      borderRadius: 12,
      padding: '16px 20px',
      minWidth: 200,
    }}>
      <div style={{ fontSize: 11, color: '#7a8499', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', marginBottom: 6 }}>
        {name}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700, color: '#e8edf5', fontFamily: '"JetBrains Mono", monospace', marginBottom: 4 }}>
        {value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
      </div>
      <div style={{ fontSize: 13, color, fontFamily: '"JetBrains Mono", monospace' }}>
        {change >= 0 ? '+' : ''}{change.toFixed(2)} ({formatChangePct(changePct)})
      </div>
    </div>
  );
}
