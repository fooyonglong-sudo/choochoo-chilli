import { Pool } from "pg";
import type { QueryResultRow } from "pg";

let pool: Pool | null = null;

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    return null;
  }

  if (!pool) {
    const url = new URL(connectionString);
    const hostname = url.hostname;
    const isLocalDatabase = hostname === "localhost" || hostname === "127.0.0.1";

    pool = new Pool({
      host: hostname,
      port: Number(url.port || 5432),
      database: url.pathname.replace(/^\//, ""),
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      ssl: isLocalDatabase ? false : { rejectUnauthorized: false },
    });
  }

  return pool;
}

export async function query<T extends QueryResultRow>(text: string, params: unknown[] = []) {
  const client = getPool();
  if (!client) {
    return null;
  }

  const result = await client.query<T>(text, params);
  return result.rows;
}

export async function pingDatabase() {
  const client = getPool();
  if (!client) {
    return { ok: false, error: "DATABASE_URL is not configured" };
  }

  try {
    await client.query("select 1");
    return { ok: true as const };
  } catch (error) {
    return {
      ok: false as const,
      error: error instanceof Error ? error.message : "Unknown database error",
    };
  }
}
