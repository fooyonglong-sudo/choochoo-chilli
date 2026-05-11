import { hasDatabaseUrl, query } from "@/lib/db";

type AuditEventInput = {
  eventType: string;
  source: string;
  summary: string;
  status?: string;
  payload?: Record<string, unknown>;
};

type AuditEventRow = {
  id: string;
  event_type: string;
  source: string;
  status: string;
  summary: string;
  payload: Record<string, unknown> | string;
  created_at: string;
};

export type AuditEventRecord = {
  id: string;
  eventType: string;
  source: string;
  status: string;
  summary: string;
  payload: Record<string, unknown>;
  createdAt: string;
};

function toAuditEvent(row: AuditEventRow): AuditEventRecord {
  const payload = typeof row.payload === "string" ? safeJsonParse(row.payload) : row.payload;
  return {
    id: row.id,
    eventType: row.event_type,
    source: row.source,
    status: row.status,
    summary: row.summary,
    payload,
    createdAt: row.created_at,
  };
}

function safeJsonParse(value: string) {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function recordAuditEvent(input: AuditEventInput) {
  if (!hasDatabaseUrl()) {
    return null;
  }

  const rows = await query<{ id: string }>(
    `insert into audit_events (event_type, source, status, summary, payload)
     values ($1, $2, $3, $4, $5::jsonb)
     returning id`,
    [
      input.eventType,
      input.source,
      input.status ?? "ok",
      input.summary,
      JSON.stringify(input.payload ?? {}),
    ],
  );

  return rows?.[0];
}

export async function listAuditEvents(limit = 20): Promise<AuditEventRecord[]> {
  const rows = await query<AuditEventRow>(
    `select id, event_type, source, status, summary, payload, created_at
     from audit_events
     order by created_at desc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map(toAuditEvent);
}

export async function sendSlackNotification(message: string) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return false;
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text: message }),
  });

  return response.ok;
}

export async function traceAndNotify(input: AuditEventInput) {
  const event = await recordAuditEvent(input);
  const slackMessage = [
    `[${input.source}] ${input.eventType}`,
    input.status ? `status: ${input.status}` : null,
    input.summary,
  ]
    .filter(Boolean)
    .join(" | ");

  try {
    await sendSlackNotification(slackMessage);
  } catch {
    // Notification delivery should not fail the primary user action.
  }

  return event;
}
