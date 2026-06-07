const express = require('express');
const cors = require('cors');
const SessionManager = require('./engine/SessionManager');
const STOCKS = require('./engine/StockRegistry');

function createApp(engine) {
  const app = express();

  app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  }));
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

  return app;
}

module.exports = createApp;
