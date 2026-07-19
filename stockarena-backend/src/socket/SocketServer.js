const { Server } = require('socket.io');
const SessionManager = require('../engine/SessionManager');

// Allowed browser origins for the socket handshake. FRONTEND_URL may be a single
// URL or a comma-separated list; the site's apex + www are always included, and
// localhost is allowed for dev. Falsy/blank entries are dropped so an unset
// FRONTEND_URL can never inject `undefined` into the allowlist.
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

class SocketServer {
  constructor(httpServer, engine) {
    this.engine = engine;
    this.io = new Server(httpServer, {
      cors: {
        origin: allowedOrigins(),
        methods: ['GET', 'POST'],
      },
    });

    this.interval = null;

    this.io.on('connection', (socket) => {
      const count = this.io.engine.clientsCount;
      console.log(`[WS] Client connected: ${socket.id} | Total: ${count}`);

      socket.emit('snapshot', {
        prices: this.engine.getAllPrices(),
        session: SessionManager.getCurrentSession(),
        ts: Date.now(),
      });

      socket.on('subscribe', ({ symbols }) => {
        if (Array.isArray(symbols)) {
          symbols.forEach((sym) => socket.join(`stock:${sym}`));
        }
      });

      socket.on('unsubscribe', ({ symbols }) => {
        if (Array.isArray(symbols)) {
          symbols.forEach((sym) => socket.leave(`stock:${sym}`));
        }
      });

      socket.on('get_history', ({ symbol, limit }) => {
        const candles = this.engine.getHistory(symbol, limit || 100);
        socket.emit('history', { symbol, candles });
      });

      socket.on('get_session', () => {
        socket.emit('session_info', SessionManager.getStatus());
      });

      socket.on('disconnect', () => {
        const remaining = this.io.engine.clientsCount;
        console.log(`[WS] Client disconnected: ${socket.id} | Remaining: ${remaining}`);
      });
    });
  }

  start() {
    this.interval = setInterval(() => {
      const prices = this.engine.tick();
      this.io.emit('prices_batch', {
        prices,
        session: SessionManager.getCurrentSession(),
        ts: Date.now(),
      });
    }, 1000);

    console.log('[WS] Price engine started — broadcasting every 1s');
  }

  stop() {
    if (this.interval) clearInterval(this.interval);
  }
}

module.exports = SocketServer;
