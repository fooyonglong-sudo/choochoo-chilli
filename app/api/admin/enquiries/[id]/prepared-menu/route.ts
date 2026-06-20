import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { updateEnquiryPreparedMenu } from "@/lib/chilli-data";
import { menuSections } from "@/lib/menu";
import { siteRedirectUrl } from "@/lib/site-url";
import { traceAndNotify } from "@/lib/trace";

const allowedMenuItems = new Set(menuSections.flatMap((section) => section.items));

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const redirectTo = String(form.get("redirect_to") ?? "/admin").trim() || "/admin";
  const preparedMenuItems = form
    .getAll("prepared_menu_items")
    .map((value) => String(value).trim())
    .filter((value) => value && allowedMenuItems.has(value));
  const preparedOther = String(form.get("prepared_other") ?? "").trim().slice(0, 500);

  try {
    await updateEnquiryPreparedMenu(id, Array.from(new Set(preparedMenuItems)), preparedOther);
    await traceAndNotify({
      eventType: "enquiry_prepared_menu_updated",
      source: "admin",
      summary: `Prepared menu updated for enquiry ${id}`,
      payload: { enquiryId: id, preparedMenuItems, preparedOther },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update prepared menu" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
