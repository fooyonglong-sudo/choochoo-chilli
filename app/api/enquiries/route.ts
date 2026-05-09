import { NextResponse } from "next/server";
import { createCateringEnquiry } from "@/lib/chilli-data";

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

  try {
    await createCateringEnquiry({
      customerName,
      customerEmail,
      eventDate,
      guestCount,
      serviceType,
      message,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create enquiry" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL(returnTo, request.url), 303);
}
