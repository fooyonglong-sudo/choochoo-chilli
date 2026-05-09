import { NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/lib/analytics";

export async function POST(request: Request) {
  let payload: Record<string, unknown> = {};

  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid analytics payload" }, { status: 400 });
  }

  const eventName = String(payload.eventName ?? "").trim();
  if (!eventName) {
    return NextResponse.json({ error: "Event name is required" }, { status: 400 });
  }

  try {
    await recordAnalyticsEvent({
      eventName,
      source: String(payload.source ?? "web"),
      path: String(payload.path ?? ""),
      referrer: String(payload.referrer ?? ""),
      sessionId: String(payload.sessionId ?? ""),
      payload,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to record analytics event" },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true });
}
