const MAX_CANDLES = 100;

class CandleStore {
  constructor(symbols) {
    this.candles = {};
    this.current = {};
    for (const sym of symbols) {
      this.candles[sym] = [];
      this.current[sym] = null;
    }
  }

  update(priceTicks) {
    const now = Date.now();
    const minuteTs = Math.floor(now / 60000) * 60000;

    for (const [sym, tick] of Object.entries(priceTicks)) {
      const price = tick.price;
      const volume = tick.volume;
      const cur = this.current[sym];

      if (!cur) {
        this.current[sym] = { symbol: sym, open: price, high: price, low: price, close: price, volume, timestamp: minuteTs };
      } else if (minuteTs > cur.timestamp) {
        // save completed candle
        this.candles[sym].push({ ...cur });
        if (this.candles[sym].length > MAX_CANDLES) {
          this.candles[sym].shift();
        }
        this.current[sym] = { symbol: sym, open: price, high: price, low: price, close: price, volume, timestamp: minuteTs };
      } else {
        cur.high = Math.max(cur.high, price);
        cur.low = Math.min(cur.low, price);
        cur.close = price;
        cur.volume += volume;
      }
    }
  }

  getCandles(symbol, limit = 100) {
    const stored = this.candles[symbol] || [];
    const cur = this.current[symbol];
    const all = cur ? [...stored, { ...cur }] : stored;
    return all.slice(-limit);
  }
}

module.exports = CandleStore;
