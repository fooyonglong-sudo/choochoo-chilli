import { NextResponse } from "next/server";
import { createCustomerReview } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";

function clean(value: FormDataEntryValue | null, maxLength: number) {
  return String(value ?? "").trim().slice(0, maxLength);
}

export async function POST(request: Request) {
  const form = await request.formData();
  const customerName = clean(form.get("customer_name"), 80);
  const customerEmail = clean(form.get("customer_email"), 120);
  const comment = clean(form.get("comment"), 1200);
  const rating = Number(form.get("rating") ?? 5);

  if (!customerName || comment.length < 10) {
    return NextResponse.redirect(siteRedirectUrl("/reviews?review_error=1#share-review"), 303);
  }

  try {
    await createCustomerReview({ customerName, customerEmail, rating, comment });
  } catch (error) {
    return NextResponse.redirect(siteRedirectUrl("/reviews?review_error=1#share-review"), 303);
  }

  return NextResponse.redirect(siteRedirectUrl("/reviews?review_submitted=1#share-review"), 303);
}
