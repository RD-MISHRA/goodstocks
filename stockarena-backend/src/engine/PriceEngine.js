const STOCKS = require('./StockRegistry');
const SessionManager = require('./SessionManager');
const CandleStore = require('./CandleStore');

const DT = 1 / (252 * 6.5 * 3600);
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function randomNormal() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function getISTHHMM() {
  const ist = new Date(Date.now() + IST_OFFSET_MS);
  return ist.getUTCHours() * 60 + ist.getUTCMinutes();
}

class PriceEngine {
  constructor() {
    this.symbols = Object.keys(STOCKS);
    this.prices = {};
    this.dayOpen = {};
    this.dayHigh = {};
    this.dayLow = {};
    this.volumes = {};
    this.lastDayReset = -1;

    for (const sym of this.symbols) {
      const stock = STOCKS[sym];
      this.prices[sym] = stock.basePrice;
      this.dayOpen[sym] = stock.basePrice;
      this.dayHigh[sym] = stock.basePrice;
      this.dayLow[sym] = stock.basePrice;
      this.volumes[sym] = 0;
    }

    this.candleStore = new CandleStore(this.symbols);
  }

  _maybeResetDay() {
    const totalMin = getISTHHMM();
    // reset at market open 9:15 IST
    const resetMin = 9 * 60 + 15;
    const today = Math.floor(Date.now() / 86400000);

    if (totalMin >= resetMin && totalMin < resetMin + 2 && this.lastDayReset !== today) {
      this.lastDayReset = today;
      for (const sym of this.symbols) {
        this.dayOpen[sym] = this.prices[sym];
        this.dayHigh[sym] = this.prices[sym];
        this.dayLow[sym] = this.prices[sym];
        this.volumes[sym] = 0;
      }
    }
  }

  tick() {
    this._maybeResetDay();

    const session = SessionManager.getCurrentSession();
    const sessionMultiplier = SessionManager.getVolatilityMultiplier();
    const now = Date.now();
    const result = {};

    for (const sym of this.symbols) {
      const stock = STOCKS[sym];
      const lastPrice = this.prices[sym];
      const effectiveVol = stock.volatility * sessionMultiplier;

      const Z = randomNormal();
      let newPrice = lastPrice * Math.exp(
        (stock.drift - 0.5 * effectiveVol * effectiveVol) * DT +
        effectiveVol * Math.sqrt(DT) * Z
      );

      // mean reversion
      const pull = stock.meanReversionSpeed * (stock.basePrice - newPrice) / stock.basePrice * DT * 10;
      newPrice = newPrice + newPrice * pull;

      // clamp
      newPrice = Math.max(stock.basePrice * 0.20, newPrice);
      newPrice = Math.min(stock.basePrice * 4.00, newPrice);
      newPrice = Math.round(newPrice * 100) / 100;

      this.prices[sym] = newPrice;
      this.dayHigh[sym] = Math.max(this.dayHigh[sym], newPrice);
      this.dayLow[sym] = Math.min(this.dayLow[sym], newPrice);

      const tickVol = Math.floor(1000 + Math.random() * 49000);
      this.volumes[sym] += tickVol;

      const open = this.dayOpen[sym];
      const change = Math.round((newPrice - open) * 100) / 100;
      const changePct = Math.round(((change / open) * 100) * 100) / 100;

      result[sym] = {
        symbol: sym,
        name: stock.name,
        price: newPrice,
        open,
        high: this.dayHigh[sym],
        low: this.dayLow[sym],
        change,
        changePct,
        volume: this.volumes[sym],
        bid: Math.round((newPrice - 0.05) * 100) / 100,
        ask: Math.round((newPrice + 0.05) * 100) / 100,
        sector: stock.sector,
        session,
        timestamp: now,
      };
    }

    this.candleStore.update(result);
    return result;
  }

  getAllPrices() {
    const session = SessionManager.getCurrentSession();
    const now = Date.now();
    const result = {};

    for (const sym of this.symbols) {
      const stock = STOCKS[sym];
      const price = this.prices[sym];
      const open = this.dayOpen[sym];
      const change = Math.round((price - open) * 100) / 100;
      const changePct = Math.round(((change / open) * 100) * 100) / 100;

      result[sym] = {
        symbol: sym,
        name: stock.name,
        price,
        open,
        high: this.dayHigh[sym],
        low: this.dayLow[sym],
        change,
        changePct,
        volume: this.volumes[sym],
        bid: Math.round((price - 0.05) * 100) / 100,
        ask: Math.round((price + 0.05) * 100) / 100,
        sector: stock.sector,
        session,
        timestamp: now,
      };
    }

    return result;
  }

  getPrice(sym) {
    if (!this.prices[sym]) return null;
    const prices = this.getAllPrices();
    return prices[sym] || null;
  }

  getHistory(sym, limit = 100) {
    return this.candleStore.getCandles(sym, limit);
  }
}

module.exports = PriceEngine;
