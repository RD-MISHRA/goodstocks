const pool = require('./pool');

// Idempotent schema setup. Called on server boot and by the backfill script.
// At this scale a single CREATE TABLE IF NOT EXISTS is plenty — no migration
// framework needed, matching the project's keep-it-simple style.
const DDL = `
  CREATE TABLE IF NOT EXISTS daily_candles (
    symbol      VARCHAR(20)   NOT NULL,
    trading_day DATE          NOT NULL,
    open        NUMERIC(12,2) NOT NULL,
    high        NUMERIC(12,2) NOT NULL,
    low         NUMERIC(12,2) NOT NULL,
    close       NUMERIC(12,2) NOT NULL,
    volume      BIGINT        NOT NULL,
    PRIMARY KEY (symbol, trading_day)
  );
`;

async function migrate() {
  await pool.query(DDL);
  console.log('[DB] Schema ready (daily_candles)');
}

module.exports = migrate;

// Allow running directly: `node src/db/migrate.js`
if (require.main === module) {
  migrate()
    .then(() => pool.end())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[DB] Migration failed:', err.message);
      process.exit(1);
    });
}
