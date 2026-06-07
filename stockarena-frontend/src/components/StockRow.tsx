import React, { useEffect, useRef, useState } from 'react';
import type { PriceTick } from '../types';
import { formatINR, formatChangePct, formatChange, formatVolume } from '../utils/formatters';
import { MiniSparkline } from './MiniSparkline';

interface Props {
  tick: PriceTick;
  index: number;
}

export const StockRow = React.memo(function StockRow({ tick, index }: Props) {
  const prevPrice = useRef(tick.price);
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (tick.price > prevPrice.current) setFlash('up');
    else if (tick.price < prevPrice.current) setFlash('down');
    prevPrice.current = tick.price;
    const t = setTimeout(() => setFlash(null), 500);
    return () => clearTimeout(t);
  }, [tick.price]);

  const flashBg =
    flash === 'up'   ? 'rgba(0,229,160,0.15)' :
    flash === 'down' ? 'rgba(255,77,109,0.15)' :
    'transparent';

  const changeColor = tick.change >= 0 ? '#00e5a0' : '#ff4d6d';
  const rowBg = index % 2 === 0 ? '#0a0d12' : '#0d1117';

  return (
    <tr
      style={{
        background: flashBg !== 'transparent' ? flashBg : rowBg,
        transition: 'background-color 0.3s',
        borderBottom: '1px solid #1e2a3a',
        cursor: 'default',
      }}
      className="stock-row"
    >
      <td style={{ padding: '8px 12px', color: '#7a8499', fontSize: 12, width: 40 }}>
        {index + 1}
      </td>
      <td style={{ padding: '8px 12px', fontFamily: '"JetBrains Mono", monospace', fontWeight: 700, color: '#e8edf5', fontSize: 13, whiteSpace: 'nowrap' }}>
        {tick.symbol}
      </td>
      <td style={{ padding: '8px 12px', color: '#7a8499', fontSize: 12, maxWidth: 180 }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
          {tick.name}
        </span>
      </td>
      <td style={{ padding: '8px 12px', fontFamily: '"JetBrains Mono", monospace', color: '#e8edf5', fontSize: 13, textAlign: 'right', whiteSpace: 'nowrap' }}>
        {formatINR(tick.price)}
      </td>
      <td style={{ padding: '8px 12px', fontFamily: '"JetBrains Mono", monospace', color: changeColor, fontSize: 13, textAlign: 'right', whiteSpace: 'nowrap' }}>
        {formatChange(tick.change)}
      </td>
      <td style={{ padding: '8px 4px', textAlign: 'right', whiteSpace: 'nowrap' }}>
        <span style={{
          display: 'inline-block',
          padding: '2px 8px',
          borderRadius: 12,
          fontSize: 12,
          fontFamily: '"JetBrains Mono", monospace',
          fontWeight: 600,
          background: tick.change >= 0 ? 'rgba(0,229,160,0.15)' : 'rgba(255,77,109,0.15)',
          color: changeColor,
        }}>
          {formatChangePct(tick.changePct)}
        </span>
      </td>
      <td style={{ padding: '8px 12px', fontFamily: '"JetBrains Mono", monospace', color: '#7a8499', fontSize: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
        {formatINR(tick.high)}
      </td>
      <td style={{ padding: '8px 12px', fontFamily: '"JetBrains Mono", monospace', color: '#7a8499', fontSize: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
        {formatINR(tick.low)}
      </td>
      <td style={{ padding: '8px 12px', color: '#7a8499', fontSize: 12, textAlign: 'right', whiteSpace: 'nowrap' }}>
        {formatVolume(tick.volume)}
      </td>
      <td style={{ padding: '8px 12px' }}>
        <span style={{
          display: 'inline-block',
          padding: '2px 8px',
          borderRadius: 12,
          fontSize: 11,
          background: '#181f2e',
          color: '#7a8499',
          whiteSpace: 'nowrap',
        }}>
          {tick.sector}
        </span>
      </td>
      <td style={{ padding: '8px 12px' }}>
        <MiniSparkline symbol={tick.symbol} />
      </td>
    </tr>
  );
});
