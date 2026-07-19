const { Pool } = require('pg');

// Singleton connection pool. DATABASE_URL is required for any DB-backed feature
// (daily history / backfill); the live tick stream still works without it.
const connectionString =
  process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/stockarena';

const pool = new Pool({ connectionString });

pool.on('error', (err) => {
  console.error('[DB] Unexpected idle client error:', err.message);
});

module.exports = pool;
