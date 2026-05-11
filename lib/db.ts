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

    // Force TLS behavior from code instead of inheriting conflicting ssl params
    // from DATABASE_URL, which can cause Node to reject the certificate chain
    // in Amplify even when the database should be reachable.
    url.searchParams.delete("sslmode");
    url.searchParams.delete("sslcert");
    url.searchParams.delete("sslkey");
    url.searchParams.delete("sslrootcert");

    pool = new Pool({
      connectionString: url.toString(),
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
