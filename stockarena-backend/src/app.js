const express = require('express');
const cors = require('cors');
const SessionManager = require('./engine/SessionManager');
const STOCKS = require('./engine/StockRegistry');
const { getDailyCandles } = require('./db/dailyCandleWriter');

// Same allowlist logic as the socket server: env (comma-separated) + site + dev.
function allowedOrigins() {
  const fromEnv = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return [
    ...fromEnv,
    'https://goodstocks.in',
    'https://www.goodstocks.in',
    'http://localhost:5173',
  ];
}

function createApp(engine) {
  const app = express();

  app.use(cors({ origin: allowedOrigins() }));
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({
      ok: true,
      stocks: Object.keys(STOCKS).length,
      session: SessionManager.getCurrentSession(),
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/prices', (req, res) => {
    res.json(engine.getAllPrices());
  });

  app.get('/api/prices/:symbol', (req, res) => {
    const tick = engine.getPrice(req.params.symbol.toUpperCase());
    if (!tick) return res.status(404).json({ error: 'Symbol not found' });
    res.json(tick);
  });

  app.get('/api/stocks', (req, res) => {
    const result = Object.values(STOCKS).map(({ symbol, name, sector, basePrice, beta }) => ({
      symbol, name, sector, basePrice, beta,
    }));
    res.json(result);
  });

  app.get('/api/gainers', (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const prices = Object.values(engine.getAllPrices());
    const gainers = prices.sort((a, b) => b.changePct - a.changePct).slice(0, limit);
    res.json(gainers);
  });

  app.get('/api/losers', (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const prices = Object.values(engine.getAllPrices());
    const losers = prices.sort((a, b) => a.changePct - b.changePct).slice(0, limit);
    res.json(losers);
  });

  app.get('/api/history/:symbol', (req, res) => {
    const limit = parseInt(req.query.limit) || 100;
    const sym = req.params.symbol.toUpperCase();
    if (!STOCKS[sym]) return res.status(404).json({ error: 'Symbol not found' });
    res.json(engine.getHistory(sym, limit));
  });

  app.get('/api/session', (req, res) => {
    res.json(SessionManager.getStatus());
  });

  // One year of persisted daily candles + today's still-forming bar, for charts.
  app.get('/api/daily-history/:symbol', async (req, res) => {
    const sym = req.params.symbol.toUpperCase();
    if (!STOCKS[sym]) return res.status(404).json({ error: 'Symbol not found' });

    try {
      const stored = await getDailyCandles(sym);
      const todayBar = engine.getTodayBar(sym);

      // Replace any stored row for today (e.g. from a same-day backfill) with the
      // live forming bar, then append it so the chart's last candle stays current.
      let candles = stored;
      if (todayBar) {
        candles = stored.filter((c) => c.trading_day !== todayBar.trading_day);
        candles.push(todayBar);
      }

      res.json({ symbol: sym, candles });
    } catch (err) {
      console.error('[API] daily-history failed:', err.message);
      res.status(503).json({ error: 'History store unavailable' });
    }
  });

  return app;
}

module.exports = createApp;
