import { NextResponse } from "next/server";
import { createCateringEnquiry, getSiteSettings } from "@/lib/chilli-data";
import { isValidSingaporePhone, normalizeSingaporePhone } from "@/lib/phone";
import { siteRedirectUrl } from "@/lib/site-url";
import { sendEnquiryConfirmation } from "@/lib/email";
import { bentoMinimumSettingKey, festiveBentoSets, parseBentoMinimumOrder } from "@/lib/menu";

export async function POST(request: Request) {
  const form = await request.formData();
  const customerName = String(form.get("customer_name") ?? "").trim();
  const customerEmail = String(form.get("customer_email") ?? "").trim();
  const customerPhone = normalizeSingaporePhone(String(form.get("customer_phone") ?? "").trim());
  const eventDate = String(form.get("event_date") ?? "").trim();
  const guestCount = Number(form.get("guest_count") ?? 0);
  const serviceType = String(form.get("service_type") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  const returnTo = String(form.get("_return_to") ?? "").trim() || "/catering/thanks";

  if (!customerName || !customerEmail || !eventDate || !serviceType || !Number.isFinite(guestCount) || guestCount < 1) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!isValidSingaporePhone(customerPhone)) {
    return NextResponse.json({ error: "Phone number must be 8 digits" }, { status: 400 });
  }
  if (serviceType === "Bento Delivery") {
    const settings = await getSiteSettings();
    const minimumViolations = festiveBentoSets
      .map((set) => {
        const quantity = Number(form.get(`bento_qty_${set.slug}`) ?? 0);
        const minimum = parseBentoMinimumOrder(settings[bentoMinimumSettingKey(set.slug)], set.minimumOrder);
        return quantity > 0 && quantity < minimum ? `${set.title} minimum is ${minimum} sets` : null;
      })
      .filter(Boolean);

    if (minimumViolations.length) {
      return NextResponse.json({ error: minimumViolations.join("; ") }, { status: 400 });
    }
  }

  const isRealEmail = !customerEmail.endsWith("@choochoochilli.local");
  const phoneFromMessage = message.match(/Phone:\s*(\d{8})/i)?.[1] ?? customerPhone;

  try {
    const result = await createCateringEnquiry({ customerName, customerEmail, eventDate, guestCount, serviceType, message });
    if (isRealEmail && result?.enquiryNumber) {
      sendEnquiryConfirmation({
        enquiryNumber: result.enquiryNumber,
        customerName,
        customerEmail,
        customerPhone: phoneFromMessage,
        serviceType,
        guestCount,
        eventDate,
        message,
      }).catch(() => null);
    }
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unable to create enquiry";
    return NextResponse.json({ error: msg }, { status: 503 });
  }

  return NextResponse.redirect(siteRedirectUrl(returnTo), 303);
}
