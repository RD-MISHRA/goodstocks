import type { CSSProperties } from 'react';
import type { PriceTick } from '../types';
import { StockRow } from './StockRow';

export type SortColumn = 'symbol' | 'price' | 'change' | 'changePct' | 'high' | 'low' | 'volume';

interface Props {
  stocks: PriceTick[];
  sortColumn: SortColumn;
  sortDirection: 'asc' | 'desc';
  onSort: (col: SortColumn) => void;
}

const thStyle = (active: boolean, align?: string): CSSProperties => ({
  padding: '10px 12px',
  color: active ? '#e8edf5' : '#7a8499',
  fontSize: 11,
  fontWeight: 600,
  textAlign: (align as 'left' | 'right') || 'left',
  letterSpacing: '0.5px',
  borderBottom: '1px solid #1e2a3a',
  cursor: 'pointer',
  userSelect: 'none',
  whiteSpace: 'nowrap',
  background: '#111620',
});

const staticThStyle: CSSProperties = {
  padding: '10px 12px',
  color: '#7a8499',
  fontSize: 11,
  fontWeight: 600,
  textAlign: 'left',
  letterSpacing: '0.5px',
  borderBottom: '1px solid #1e2a3a',
  background: '#111620',
};

export function StockTable({ stocks, sortColumn, sortDirection, onSort }: Props) {
  const arrow = sortDirection === 'asc' ? ' ↑' : ' ↓';
  const s = (col: SortColumn) => sortColumn === col ? arrow : '';

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' }}>
        <thead>
          <tr style={{ position: 'sticky', top: 0, zIndex: 10 }}>
            <th style={staticThStyle}>#</th>
            <th style={thStyle(sortColumn === 'symbol')} onClick={() => onSort('symbol')}>Symbol{s('symbol')}</th>
            <th style={staticThStyle}>Company</th>
            <th style={thStyle(sortColumn === 'price', 'right')} onClick={() => onSort('price')}>Price{s('price')}</th>
            <th style={thStyle(sortColumn === 'change', 'right')} onClick={() => onSort('change')}>Change{s('change')}</th>
            <th style={thStyle(sortColumn === 'changePct', 'right')} onClick={() => onSort('changePct')}>Chg%{s('changePct')}</th>
            <th style={thStyle(sortColumn === 'high', 'right')} onClick={() => onSort('high')}>High{s('high')}</th>
            <th style={thStyle(sortColumn === 'low', 'right')} onClick={() => onSort('low')}>Low{s('low')}</th>
            <th style={thStyle(sortColumn === 'volume', 'right')} onClick={() => onSort('volume')}>Volume{s('volume')}</th>
            <th style={staticThStyle}>Sector</th>
            <th style={staticThStyle}>Chart</th>
          </tr>
        </thead>
        <tbody>
          {stocks.map((tick, i) => (
            <StockRow key={tick.symbol} tick={tick} index={i} />
          ))}
        </tbody>
      </table>
      {stocks.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#7a8499' }}>
          No stocks match the filter.
        </div>
      )}
    </div>
  );
}
