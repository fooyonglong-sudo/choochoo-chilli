import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteCustomerReview } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";
import { traceAndNotify } from "@/lib/trace";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const redirectTo = String(form.get("redirect_to") ?? "/admin?section=reviews").trim() || "/admin?section=reviews";

  try {
    await deleteCustomerReview(id);
    await traceAndNotify({
      eventType: "customer_review_deleted",
      source: "admin",
      summary: `Customer review ${id} deleted by admin`,
      payload: { reviewId: id },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to delete customer review" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
