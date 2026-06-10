import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteOrder } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";
import { traceAndNotify } from "@/lib/trace";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const redirectTo = String(form.get("redirect_to") ?? "/admin").trim() || "/admin";

  try {
    await deleteOrder(id);
    await traceAndNotify({
      eventType: "order_deleted",
      source: "admin",
      summary: `Order ${id} deleted by admin`,
      payload: { orderId: id },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to delete order" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
