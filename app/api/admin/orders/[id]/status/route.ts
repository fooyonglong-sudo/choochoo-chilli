import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { updateOrderStatus } from "@/lib/chilli-data";

const allowedStatuses = new Set([
  "new",
  "payment_pending",
  "reviewing",
  "confirmed",
  "paid",
  "payment_failed",
  "in-progress",
  "fulfilled",
  "cancelled",
]);

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const status = String(form.get("status") ?? "").trim();

  if (!allowedStatuses.has(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    await updateOrderStatus(id, status);
    await traceAndNotify({
      eventType: "order_status_updated",
      source: "admin",
      summary: `Order ${id} moved to ${status}`,
      payload: { orderId: id, status },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update order status" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL("/admin", request.url), 303);
}
