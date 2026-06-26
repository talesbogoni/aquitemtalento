import { Pool, type QueryResultRow } from "pg";

const globalForPg = globalThis as unknown as { pgPool: Pool };

const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });

if (process.env.NODE_ENV !== "production") globalForPg.pgPool = pool;

export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params?: unknown[]
): Promise<T[]> {
  const result = await pool.query<T>(sql, params as unknown[]);
  return result.rows;
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params?: unknown[]
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function queryAsUser<T extends QueryResultRow = QueryResultRow>(
  perfilId: string,
  sql: string,
  params?: unknown[]
): Promise<T[]> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('app.current_perfil_id', $1, TRUE)", [perfilId]);
    const result = await client.query<T>(sql, params as unknown[]);
    await client.query("COMMIT");
    return result.rows;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function queryOneAsUser<T extends QueryResultRow = QueryResultRow>(
  perfilId: string,
  sql: string,
  params?: unknown[]
): Promise<T | null> {
  const rows = await queryAsUser<T>(perfilId, sql, params);
  return rows[0] ?? null;
}
