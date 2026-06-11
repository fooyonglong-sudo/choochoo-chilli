import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteCustomerReview, updateCustomerReviewStatus } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";
import { traceAndNotify } from "@/lib/trace";

const allowedStatuses = new Set(["pending", "approved", "hidden", "delete"]);

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const status = String(form.get("status") ?? "").trim();
  const redirectTo = String(form.get("redirect_to") ?? "/admin?section=reviews").trim() || "/admin?section=reviews";

  if (!allowedStatuses.has(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    if (status === "delete") {
      await deleteCustomerReview(id);
      await traceAndNotify({
        eventType: "customer_review_deleted",
        source: "admin",
        summary: `Customer review ${id} deleted by admin`,
        payload: { reviewId: id },
      });

      return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
    }

    await updateCustomerReviewStatus(id, status);
    await traceAndNotify({
      eventType: "customer_review_status_updated",
      source: "admin",
      summary: `Customer review ${id} moved to ${status}`,
      payload: { reviewId: id, status },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update customer review" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
