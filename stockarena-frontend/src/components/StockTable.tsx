import type { CSSProperties } from 'react';
import type { PriceTick } from '../types';
import { StockRow } from './StockRow';
import { colors } from '../theme';

export type SortColumn = 'symbol' | 'price' | 'change' | 'changePct' | 'high' | 'low' | 'volume';

interface Props {
  stocks: PriceTick[];
  sortColumn: SortColumn;
  sortDirection: 'asc' | 'desc';
  onSort: (col: SortColumn) => void;
  onSelect: (symbol: string) => void;
}

const thBase: CSSProperties = {
  padding: '12px 16px',
  fontSize: 12,
  fontWeight: 600,
  letterSpacing: '0.2px',
  borderBottom: `1px solid ${colors.border}`,
  background: colors.surface,
  whiteSpace: 'nowrap',
  userSelect: 'none',
};

const th = (active: boolean, align: 'left' | 'right', clickable = true): CSSProperties => ({
  ...thBase,
  color: active ? colors.text : colors.textMuted,
  textAlign: align,
  cursor: clickable ? 'pointer' : 'default',
});

export function StockTable({ stocks, sortColumn, sortDirection, onSort, onSelect }: Props) {
  const arrow = sortDirection === 'asc' ? ' ↑' : ' ↓';
  const s = (col: SortColumn) => sortColumn === col ? arrow : '';

  return (
    <div style={{
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      borderRadius: 14,
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(16,24,40,0.04)',
    }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' }}>
          <thead>
            <tr>
              <th style={th(sortColumn === 'symbol', 'left')} onClick={() => onSort('symbol')}>Company{s('symbol')}</th>
              <th className="col-hide-mobile" style={th(false, 'left', false)}></th>
              <th style={th(sortColumn === 'changePct', 'right')} onClick={() => onSort('changePct')}>Market price (1D){s('changePct')}</th>
              <th className="col-hide-mobile" style={th(sortColumn === 'volume', 'right')} onClick={() => onSort('volume')}>Volume{s('volume')}</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((tick, i) => (
              <StockRow key={tick.symbol} tick={tick} index={i} onSelect={onSelect} />
            ))}
          </tbody>
        </table>
      </div>
      {stocks.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 0', color: colors.textMuted }}>
          No stocks match the filter.
        </div>
      )}
    </div>
  );
}
