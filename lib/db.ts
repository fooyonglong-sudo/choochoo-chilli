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
    pool = new Pool({
      connectionString,
      ssl: connectionString.includes("rds.amazonaws.com") || connectionString.includes("sslmode=require")
        ? { rejectUnauthorized: false }
        : false,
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
