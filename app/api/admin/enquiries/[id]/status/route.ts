import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { deleteEnquiry, updateEnquiryStatus } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";

const allowedStatuses = new Set(["new", "prepared", "completed", "delete"]);

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const status = String(form.get("status") ?? "").trim();
  const redirectTo = String(form.get("redirect_to") ?? "/admin").trim() || "/admin";

  if (!allowedStatuses.has(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    if (status === "delete") {
      await deleteEnquiry(id);
      await traceAndNotify({
        eventType: "enquiry_deleted",
        source: "admin",
        summary: `Enquiry ${id} deleted by admin`,
        payload: { enquiryId: id },
      });

      return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
    }

    await updateEnquiryStatus(id, status);
    await traceAndNotify({
      eventType: "enquiry_status_updated",
      source: "admin",
      summary: `Enquiry ${id} moved to ${status}`,
      payload: { enquiryId: id, status },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update enquiry status" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
