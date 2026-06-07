require('dotenv').config();
const http = require('http');
const PriceEngine = require('./src/engine/PriceEngine');
const SocketServer = require('./src/socket/SocketServer');
const createApp = require('./src/app');

const PORT = process.env.PORT || 4000;

const engine = new PriceEngine();
const app = createApp(engine);
const httpServer = http.createServer(app);
const socketServer = new SocketServer(httpServer, engine);

socketServer.start();

httpServer.listen(PORT, () => {
  console.log(`\n  StockArena Backend`);
  console.log(`  Server running   → http://localhost:${PORT}`);
  console.log(`  WebSocket ready  → ws://localhost:${PORT}`);
  console.log(`  100 stocks ticking every 1s\n`);
});
