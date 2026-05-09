import { hasDatabaseUrl, query } from "@/lib/db";

export type AnalyticsEventInput = {
  eventName: string;
  source?: string;
  path?: string;
  referrer?: string;
  sessionId?: string;
  payload?: Record<string, unknown>;
};

type AnalyticsEventRow = {
  id: string;
  event_name: string;
  source: string;
  path: string;
  referrer: string;
  session_id: string;
  payload: Record<string, unknown> | string;
  created_at: string;
};

export type AnalyticsEventRecord = {
  id: string;
  eventName: string;
  source: string;
  path: string;
  referrer: string;
  sessionId: string;
  payload: Record<string, unknown>;
  createdAt: string;
};

function safeJsonParseObject(value: string) {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function toAnalyticsEvent(row: AnalyticsEventRow): AnalyticsEventRecord {
  const payload = typeof row.payload === "string" ? safeJsonParseObject(row.payload) : row.payload;
  return {
    id: row.id,
    eventName: row.event_name,
    source: row.source,
    path: row.path,
    referrer: row.referrer,
    sessionId: row.session_id,
    payload,
    createdAt: row.created_at,
  };
}

export async function recordAnalyticsEvent(input: AnalyticsEventInput) {
  if (!hasDatabaseUrl()) {
    return null;
  }

  const rows = await query<{ id: string }>(
    `insert into analytics_events (event_name, source, path, referrer, session_id, payload)
     values ($1, $2, $3, $4, $5, $6::jsonb)
     returning id`,
    [
      input.eventName,
      input.source ?? "web",
      input.path ?? "",
      input.referrer ?? "",
      input.sessionId ?? "",
      JSON.stringify(input.payload ?? {}),
    ],
  );

  return rows?.[0];
}

export async function listAnalyticsEvents(limit = 20): Promise<AnalyticsEventRecord[]> {
  const rows = await query<AnalyticsEventRow>(
    `select id, event_name, source, path, referrer, session_id, payload, created_at
     from analytics_events
     order by created_at desc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map(toAnalyticsEvent);
}
