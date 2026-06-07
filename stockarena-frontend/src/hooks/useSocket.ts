import { useEffect } from 'react';
import { socket } from '../socket/socket';
import { usePriceStore } from '../store/priceStore';
import type { PriceTick } from '../types';

export function useSocket() {
  const setPricesBatch = usePriceStore((s) => s.setPricesBatch);
  const setConnected = usePriceStore((s) => s.setConnected);
  const connected = usePriceStore((s) => s.connected);
  const session = usePriceStore((s) => s.session);

  useEffect(() => {
    socket.connect();

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('snapshot', (data: { prices: Record<string, PriceTick>; session: string; ts: number }) => {
      setPricesBatch(data);
    });
    socket.on('prices_batch', (data: { prices: Record<string, PriceTick>; session: string; ts: number }) => {
      setPricesBatch(data);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('snapshot');
      socket.off('prices_batch');
      socket.disconnect();
    };
  }, []);

  return { connected, session };
}
