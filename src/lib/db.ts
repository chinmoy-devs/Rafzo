import { attachDatabasePool } from '@vercel/functions';
import { Pool, QueryResultRow } from 'pg';

declare global {
  var rafzoPool: Pool | undefined;
}

function createPool() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 5000,
  });
  // Without a listener, a connection that drops while idle would stop the whole server
  pool.on('error', (error) => console.error('Idle database connection lost:', error.message));
  // On Vercel, closes idle connections before a function is put to sleep. Does nothing elsewhere
  attachDatabasePool(pool);
  return pool;
}

/** Runs one query. Values always go in `values`, never into the text. */
export function query<Row extends QueryResultRow>(text: string, values?: unknown[]) {
  if (!process.env.DATABASE_URL) return Promise.reject(new Error('DATABASE_URL is not set'));
  // Kept on globalThis, so reloading in development does not open a new pool every time
  globalThis.rafzoPool ??= createPool();
  return globalThis.rafzoPool.query<Row>(text, values);
}
