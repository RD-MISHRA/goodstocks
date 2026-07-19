import React, { useEffect, useRef, useState } from 'react';
import type { PriceTick } from '../types';
import { formatINR, formatChangePct, formatChange, formatVolume } from '../utils/formatters';
import { MiniSparkline } from './MiniSparkline';
import { colors, mono, avatarColor } from '../theme';

interface Props {
  tick: PriceTick;
  index: number;
  onSelect: (symbol: string) => void;
}

export const StockRow = React.memo(function StockRow({ tick, onSelect }: Props) {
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
    flash === 'up'   ? colors.upSoft :
    flash === 'down' ? colors.downSoft :
    'transparent';

  const changeColor = tick.change >= 0 ? colors.up : colors.down;
  const initials = tick.symbol.replace(/[^A-Z0-9]/gi, '').slice(0, 2).toUpperCase();

  return (
    <tr
      onClick={() => onSelect(tick.symbol)}
      style={{
        background: flashBg,
        transition: 'background-color 0.3s',
        borderBottom: `1px solid ${colors.border}`,
        cursor: 'pointer',
      }}
      className="stock-row"
    >
      {/* Company: avatar + name + symbol */}
      <td style={{ padding: '12px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: avatarColor(tick.symbol), color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 13, fontFamily: mono,
          }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{
              color: colors.text, fontSize: 14, fontWeight: 600,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200,
            }}>
              {tick.name}
            </div>
            <div style={{ color: colors.textMuted, fontSize: 12, fontFamily: mono, marginTop: 2 }}>
              {tick.symbol} · {tick.sector}
            </div>
          </div>
        </div>
      </td>

      {/* Sparkline */}
      <td className="col-hide-mobile" style={{ padding: '12px 16px', width: 100 }}>
        <MiniSparkline symbol={tick.symbol} />
      </td>

      {/* Market price (1D): price with change stacked below */}
      <td style={{ padding: '12px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}>
        <div style={{ color: colors.text, fontSize: 14, fontWeight: 600, fontFamily: mono }}>
          {formatINR(tick.price)}
        </div>
        <div style={{ color: changeColor, fontSize: 12, fontFamily: mono, marginTop: 2 }}>
          {formatChange(tick.change)} ({formatChangePct(tick.changePct)})
        </div>
      </td>

      {/* Volume */}
      <td className="col-hide-mobile" style={{ padding: '12px 16px', textAlign: 'right', whiteSpace: 'nowrap', color: colors.textMuted, fontSize: 13, fontFamily: mono }}>
        {formatVolume(tick.volume)}
      </td>
    </tr>
  );
});
