import { NextResponse } from "next/server";

import { createNewsletterSubscription } from "@/lib/chilli-data";

export async function POST(request: Request) {
  const form = await request.formData();
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  try {
    await createNewsletterSubscription({
      email,
      name,
      source: "homepage",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to subscribe" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL("/newsletter/thanks", request.url), 303);
}
