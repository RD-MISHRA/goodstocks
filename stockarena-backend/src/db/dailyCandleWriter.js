const pool = require('./pool');

// Bulk upsert of daily OHLCV bars. Shared by the one-off backfill and the
// live end-of-day persistence path. Re-running with the same trading_day
// overwrites the row, so both callers are safe to repeat.
//
// rows: [{ symbol, trading_day, open, high, low, close, volume }]
//   trading_day is a 'YYYY-MM-DD' string (or Date).
async function upsertDailyCandles(rows) {
  if (!rows || rows.length === 0) return 0;

  // Build a multi-row VALUES list with positional params: 7 columns per row.
  const cols = 7;
  const valuesSql = rows
    .map((_, i) => {
      const b = i * cols;
      return `($${b + 1},$${b + 2},$${b + 3},$${b + 4},$${b + 5},$${b + 6},$${b + 7})`;
    })
    .join(',');

  const params = [];
  for (const r of rows) {
    params.push(r.symbol, r.trading_day, r.open, r.high, r.low, r.close, r.volume);
  }

  const sql = `
    INSERT INTO daily_candles (symbol, trading_day, open, high, low, close, volume)
    VALUES ${valuesSql}
    ON CONFLICT (symbol, trading_day) DO UPDATE SET
      open   = EXCLUDED.open,
      high   = EXCLUDED.high,
      low    = EXCLUDED.low,
      close  = EXCLUDED.close,
      volume = EXCLUDED.volume;
  `;

  const res = await pool.query(sql, params);
  return res.rowCount;
}

// Chunked variant so a full 137-symbol × 252-day backfill (~34k rows) stays
// well under Postgres's 65535 bound-parameter limit (7 cols → ~9000 rows/chunk).
async function upsertDailyCandlesChunked(rows, chunkSize = 5000) {
  let total = 0;
  for (let i = 0; i < rows.length; i += chunkSize) {
    total += await upsertDailyCandles(rows.slice(i, i + chunkSize));
  }
  return total;
}

// Read all stored daily candles for a symbol in chronological order.
// Returns rows with numeric OHLCV and a 'YYYY-MM-DD' trading_day string.
async function getDailyCandles(symbol) {
  const res = await pool.query(
    `SELECT symbol,
            to_char(trading_day, 'YYYY-MM-DD') AS trading_day,
            open::float8  AS open,
            high::float8  AS high,
            low::float8   AS low,
            close::float8 AS close,
            volume::bigint AS volume
       FROM daily_candles
      WHERE symbol = $1
      ORDER BY trading_day ASC`,
    [symbol]
  );
  return res.rows.map((r) => ({ ...r, volume: Number(r.volume) }));
}

module.exports = {
  upsertDailyCandles,
  upsertDailyCandlesChunked,
  getDailyCandles,
};
