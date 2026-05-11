import { NextResponse } from "next/server";
import { createCateringEnquiry } from "@/lib/chilli-data";

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const OWNER_CHAT_ID = "385218009";

async function sendTelegramFallback(fields: {
  customerName: string;
  customerEmail: string;
  eventDate: string;
  guestCount: number;
  serviceType: string;
  message: string;
}) {
  if (!TELEGRAM_TOKEN) return;
  const text =
    `📋 *New Catering Enquiry* (DB unavailable — saved via Telegram)\n\n` +
    `*Name:* ${fields.customerName}\n` +
    `*Email:* ${fields.customerEmail}\n` +
    `*Event Date:* ${fields.eventDate}\n` +
    `*Guests:* ${fields.guestCount}\n` +
    `*Service:* ${fields.serviceType}\n` +
    (fields.message ? `*Notes:* ${fields.message}` : "");
  await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: OWNER_CHAT_ID, text, parse_mode: "Markdown" }),
  }).catch(() => null);
}

export async function POST(request: Request) {
  const form = await request.formData();
  const customerName = String(form.get("customer_name") ?? "").trim();
  const customerEmail = String(form.get("customer_email") ?? "").trim();
  const eventDate = String(form.get("event_date") ?? "").trim();
  const guestCount = Number(form.get("guest_count") ?? 0);
  const serviceType = String(form.get("service_type") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const returnTo = String(form.get("_return_to") ?? "").trim() || "/catering/thanks";

  if (!customerName || !customerEmail || !eventDate || !serviceType || !Number.isFinite(guestCount) || guestCount < 1) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const enquiryData = { customerName, customerEmail, eventDate, guestCount, serviceType, message };

  try {
    await createCateringEnquiry(enquiryData);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "";
    // DB not configured — fall back to Telegram so the enquiry isn't lost
    if (msg.includes("DATABASE_URL") || msg.includes("not configured")) {
      await sendTelegramFallback(enquiryData);
      // Still redirect to thanks — customer experience unaffected
      return NextResponse.redirect(new URL(returnTo, request.url), 303);
    }
    // Real DB error — surface it
    return NextResponse.json({ error: msg || "Unable to create enquiry" }, { status: 503 });
  }

  return NextResponse.redirect(new URL(returnTo, request.url), 303);
}
