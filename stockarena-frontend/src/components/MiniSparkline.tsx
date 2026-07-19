import { useEffect, useState } from 'react';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { socket } from '../socket/socket';
import { colors } from '../theme';
import type { Candle } from '../types';

interface Props {
  symbol: string;
}

export function MiniSparkline({ symbol }: Props) {
  const [candles, setCandles] = useState<Candle[]>([]);

  useEffect(() => {
    socket.emit('get_history', { symbol, limit: 20 });

    const handler = (data: { symbol: string; candles: Candle[] }) => {
      if (data.symbol === symbol) {
        setCandles(data.candles);
      }
    };

    socket.on('history', handler);

    return () => {
      socket.off('history', handler);
    };
  }, [symbol]);

  if (candles.length < 2) {
    return (
      <div style={{ width: 80, height: 32, background: colors.chipBg, borderRadius: 4 }} />
    );
  }

  const first = candles[0].close;
  const last = candles[candles.length - 1].close;
  const lineColor = last >= first ? colors.up : colors.down;
  const data = candles.map((c) => ({ v: c.close }));

  return (
    <div style={{ width: 80, height: 32 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={lineColor}
            strokeWidth={1.5}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
