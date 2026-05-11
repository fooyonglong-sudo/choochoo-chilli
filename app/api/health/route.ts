import { NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db";

// Diagnostic endpoint — shows env var presence (never values) to confirm Amplify config
export const dynamic = "force-dynamic";

export async function GET() {
  const dbUrl = process.env.DATABASE_URL?.trim() ?? "";
  const dbPing = await pingDatabase();

  // Redact the URL but show enough to confirm it's set and which host
  let dbStatus = "NOT SET";
  if (dbUrl) {
    try {
      const u = new URL(dbUrl);
      dbStatus = `SET — host: ${u.hostname}, db: ${u.pathname.slice(1)}`;
    } catch {
      dbStatus = "SET (unparseable URL)";
    }
  }

  return NextResponse.json({
    ok: Boolean(dbUrl) && dbPing.ok,
    timestamp: new Date().toISOString(),
    nodeEnv: process.env.NODE_ENV,
    database: dbPing,
    env: {
      DATABASE_URL: dbStatus,
      CHILLI_ADMIN_PASSWORD: process.env.CHILLI_ADMIN_PASSWORD ? "SET" : "NOT SET",
      TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ? "SET" : "NOT SET",
      CHILLI_CHECKOUT_MODE: process.env.CHILLI_CHECKOUT_MODE ?? "NOT SET",
      CHILLI_SITE_URL: process.env.CHILLI_SITE_URL ?? "NOT SET",
    },
  });
}
