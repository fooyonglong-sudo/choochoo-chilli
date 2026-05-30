import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { siteRedirectUrl } from "@/lib/site-url";
import { query } from "@/lib/db";

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const OWNER_CHAT_ID = "385218009";

async function sendTelegram(text: string) {
  if (!TELEGRAM_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: OWNER_CHAT_ID, text, parse_mode: "Markdown" }),
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const title = formData.get("title")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const submittedBy = formData.get("submitted_by")?.toString().trim() || "admin";

  if (!title || !description) {
    return NextResponse.redirect(siteRedirectUrl("/admin?error=missing_fields"));
  }

  let telegramSent = false;
  try {
    const msg =
      `🎨 *Website Change Request*\n\n` +
      `*From:* ${submittedBy}\n` +
      `*Title:* ${title}\n\n` +
      `*Request:*\n${description}\n\n` +
      `_Reply "deploy [description]" or forward to Claude Code to implement._`;
    await sendTelegram(msg);
    telegramSent = true;
  } catch {
    // non-fatal
  }

  await query(
    `INSERT INTO change_requests (title, description, submitted_by, telegram_sent)
     VALUES ($1, $2, $3, $4)`,
    [title, description, submittedBy, telegramSent]
  );

  return NextResponse.redirect(siteRedirectUrl("/admin?change_sent=1"));
}
