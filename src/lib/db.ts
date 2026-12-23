import { attachDatabasePool } from '@vercel/functions';
import { Pool, PoolClient, QueryResultRow } from 'pg';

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

/** Kept on globalThis, so reloading in development does not open a new pool every time. */
const pool = () => {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  return (globalThis.rafzoPool ??= createPool());
};

/** Runs one query. Values always go in `values`, never into the text. */
export async function query<Row extends QueryResultRow>(text: string, values?: unknown[]) {
  return pool().query<Row>(text, values);
}

/** Runs several queries that all count or all do not. An error inside undoes everything. */
export async function transaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await pool().connect();
  try {
    await client.query('begin');
    const result = await work(client);
    await client.query('commit');
    return result;
  } catch (error) {
    await client.query('rollback').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
