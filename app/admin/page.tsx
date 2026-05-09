import type { ReactNode } from "react";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getStorefrontSnapshot,
  listAdminDeliveryRules,
  listAdminEnquiries,
  listAdminConfirmations,
  listAdminOrders,
  listAdminProducts,
  listAdminSubscribers,
} from "@/lib/chilli-data";
import { listAnalyticsEvents } from "@/lib/analytics";
import { listAuditEvents } from "@/lib/trace";
import { getRecoverySnapshot } from "@/lib/recovery";

const orderStatuses = ["new", "payment_pending", "reviewing", "confirmed", "paid", "payment_failed", "in-progress", "fulfilled", "cancelled"];
const enquiryStatuses = ["new", "reviewing", "quoted", "confirmed", "closed"];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-SG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; inventory_error?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-3xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full rounded-[2rem] bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Admin</p>
          <h1 className="mt-2 font-display text-5xl tracking-tight">Chilli operations review.</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-surface-muted">
            Log in to review orders, enquiries, and newsletter signups.
          </p>
          {params.error ? (
            <p className="mt-4 rounded-[1.25rem] bg-[#f8e8e3] px-4 py-3 text-sm font-semibold text-primary">
              Invalid admin password.
            </p>
          ) : null}
          {params.inventory_error ? (
            <p className="mt-4 rounded-[1.25rem] bg-[#f8e8e3] px-4 py-3 text-sm font-semibold text-primary">
              Inventory update failed.
            </p>
          ) : null}
          <form action="/api/admin/login" method="post" className="mt-8 grid gap-4 rounded-[1.75rem] bg-[#f5e3dc] p-6">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-primary">Admin password</span>
              <input
                name="password"
                type="password"
                required
                placeholder="Enter your admin password"
                className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
              />
            </label>
            <button type="submit" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
              Open admin review
            </button>
          </form>
          <p className="mt-4 text-sm leading-6 text-surface-muted">
            This route is local-first. Set `CHILLI_ADMIN_PASSWORD` in `.env.local` for a real password.
          </p>
        </div>
      </div>
    );
  }

  const [snapshot, orders, enquiries, subscribers, confirmations, analyticsEvents, products, deliveryRules, audits, recovery] = await Promise.all([
    getStorefrontSnapshot(),
    listAdminOrders(10),
    listAdminEnquiries(10),
    listAdminSubscribers(10),
    listAdminConfirmations(10),
    listAnalyticsEvents(10),
    listAdminProducts(10),
    listAdminDeliveryRules(10),
    listAuditEvents(8),
    Promise.resolve(getRecoverySnapshot()),
  ]);
  const attentionOrders = orders.filter((order) => ["new", "reviewing", "payment_pending", "payment_failed"].includes(order.status));
  const attentionEnquiries = enquiries.filter((enquiry) => ["new", "reviewing"].includes(enquiry.status));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Admin</p>
          <h1 className="mt-2 font-display text-5xl tracking-tight">Storefront review and operations.</h1>
          <p className="mt-4 text-lg leading-8 text-surface-muted">
            This keeps the business state visible: what came in, what changed status, and what needs attention.
          </p>
        </div>
        <form action="/api/admin/logout" method="post">
          <button type="submit" className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-5 py-3 text-sm font-semibold text-primary">
            Log out
          </button>
        </form>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Database" value={snapshot.databaseConnected ? "Connected" : "Seed fallback"} detail="Real rows and status writes" />
        <MetricCard label="Orders" value={String(snapshot.orderCount)} detail="Captured order intents" />
        <MetricCard label="Enquiries" value={String(snapshot.enquiryCount)} detail="Catering and event leads" />
        <MetricCard label="Subscribers" value={String(snapshot.subscriberCount)} detail="Newsletter signups" />
      </section>

      <section className="mt-8 grid gap-4 xl:grid-cols-4">
        <MetricCard
          label="Attention orders"
          value={String(attentionOrders.length)}
          detail={attentionOrders.length ? "Orders waiting for review or confirmation." : "No orders need attention."}
        />
        <MetricCard
          label="Attention enquiries"
          value={String(attentionEnquiries.length)}
          detail={attentionEnquiries.length ? "Catering leads waiting for follow-up." : "No enquiries need attention."}
        />
        <MetricCard
          label="Audit rows"
          value={String(snapshot.auditCount)}
          detail={snapshot.latestAudit ? `Latest: ${snapshot.latestAudit.eventType}` : "No recorded audit rows yet."}
        />
        <MetricCard
          label="Confirmations"
          value={String(snapshot.confirmationCount)}
          detail={snapshot.latestConfirmation ? `Latest: ${snapshot.latestConfirmation.template}` : "No confirmation rows yet."}
        />
        <MetricCard
          label="Payments pending"
          value={String(orders.filter((order) => order.paymentStatus === "pending").length)}
          detail="PayNow / PayLah orders waiting for reconciliation."
        />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="grid gap-6">
          <AdminPanel
            title="Attention queue"
            description="The rows most likely to need a decision right now."
            count={attentionOrders.length + attentionEnquiries.length}
          >
            <div className="grid gap-3">
              {attentionOrders.slice(0, 3).map((order) => (
                <AttentionRow
                  key={order.id}
                  label="Order"
                  title={order.customerName}
                  detail={`${order.status} · ${order.deliveryMethod} · ${formatDate(order.createdAt)}`}
                />
              ))}
              {attentionEnquiries.slice(0, 3).map((enquiry) => (
                <AttentionRow
                  key={enquiry.id}
                  label="Enquiry"
                  title={enquiry.customerName}
                  detail={`${enquiry.status} · ${enquiry.serviceType} · ${formatDate(enquiry.createdAt)}`}
                />
              ))}
              {!attentionOrders.length && !attentionEnquiries.length ? (
                <EmptyState label="Nothing needs attention right now." />
              ) : null}
            </div>
          </AdminPanel>

          <AdminPanel
            title="Orders"
            description="Recent baskets and checkout intents from the storefront."
            count={orders.length}
          >
            <div className="grid gap-4">
              {orders.map((order) => (
                <article key={order.id} className="rounded-[1.5rem] border border-[rgba(144,111,107,0.14)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{order.deliveryMethod}</p>
                      <h3 className="mt-2 text-2xl font-black tracking-tight text-primary">{order.customerName}</h3>
                      <p className="mt-2 text-sm text-surface-muted">{order.customerEmail}</p>
                      {order.customerPhone ? (
                        <p className="mt-1 text-sm font-semibold text-primary">📞 {order.customerPhone}</p>
                      ) : null}
                      <p className="mt-2 text-xs text-surface-muted">
                        Payment: <span className="font-semibold text-primary">{order.paymentMode}</span>
                        {order.paymentReference ? (
                          <>
                            {" "}
                            · Ref <span className="font-semibold text-primary">{order.paymentReference}</span>
                          </>
                        ) : null}
                        {order.deliveryRuleTitle ? (
                          <>
                            {" "}
                            · Delivery <span className="font-semibold text-primary">{order.deliveryRuleTitle}</span>
                          </>
                        ) : null}
                        {order.deliveryFee ? (
                          <>
                            {" "}
                            · Fee <span className="font-semibold text-primary">SGD {order.deliveryFee.toFixed(2)}</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-secondary">{order.status}</p>
                      <p className="mt-2 text-sm text-surface-muted">{formatDate(order.createdAt)}</p>
                      <p className="mt-2 text-xs uppercase tracking-[0.22em] text-secondary">
                        {order.paymentStatus}
                        {order.paymentReconciledAt ? ` · ${formatDate(order.paymentReconciledAt)}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-surface-muted">
                    {order.items.map((item) => (
                      <div key={`${order.id}-${item.productSlug}`} className="flex items-center justify-between gap-4">
                        <span>
                          {item.productName ?? item.productSlug} × {item.quantity}
                        </span>
                        <span className="font-semibold text-primary">SGD {item.unitPrice.toFixed(2)}</span>
                      </div>
                    ))}
                    {order.notes ? <p className="rounded-[1.25rem] bg-[#faf3ef] px-4 py-3">{order.notes}</p> : null}
                  </div>
                  <form action={`/api/admin/orders/${order.id}/status`} method="post" className="mt-4 flex flex-wrap items-center gap-3">
                    <select
                      name="status"
                      defaultValue={order.status}
                      className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
                      Update status
                    </button>
                  </form>
                </article>
              ))}
              {!orders.length ? <EmptyState label="No orders yet." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel
            title="Enquiries"
            description="Catering requests and event leads awaiting follow-up."
            count={enquiries.length}
          >
            <div className="grid gap-4">
              {enquiries.map((enquiry) => (
                <article key={enquiry.id} className="rounded-[1.5rem] border border-[rgba(144,111,107,0.14)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{enquiry.serviceType}</p>
                      <h3 className="mt-2 text-2xl font-black tracking-tight text-primary">{enquiry.customerName}</h3>
                      <p className="mt-2 text-sm text-surface-muted">{enquiry.customerEmail}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-secondary">{enquiry.status}</p>
                      <p className="mt-2 text-sm text-surface-muted">{formatDate(enquiry.createdAt)}</p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-surface-muted sm:grid-cols-3">
                    <span>Date: {enquiry.eventDate}</span>
                    <span>Guests: {enquiry.guestCount}</span>
                    <span>Updated: {formatDate(enquiry.updatedAt)}</span>
                  </div>
                  {enquiry.message ? <p className="mt-4 rounded-[1.25rem] bg-[#faf3ef] px-4 py-3 text-sm text-surface-muted">{enquiry.message}</p> : null}
                  <form action={`/api/admin/enquiries/${enquiry.id}/status`} method="post" className="mt-4 flex flex-wrap items-center gap-3">
                    <select
                      name="status"
                      defaultValue={enquiry.status}
                      className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                    >
                      {enquiryStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
                      Update status
                    </button>
                  </form>
                </article>
              ))}
              {!enquiries.length ? <EmptyState label="No enquiries yet." /> : null}
            </div>
          </AdminPanel>
        </div>

        <div className="grid gap-6">
          <AdminPanel title="Subscribers" description="Newsletter signups captured from the homepage." count={subscribers.length}>
            <div className="grid gap-3">
              {subscribers.map((subscriber) => (
                <article key={subscriber.id} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
                  <p className="font-semibold text-primary">{subscriber.email}</p>
                  <p className="text-sm text-surface-muted">
                    {subscriber.name || "No name"} · {subscriber.source} · {formatDate(subscriber.createdAt)}
                  </p>
                </article>
              ))}
              {!subscribers.length ? <EmptyState label="No subscribers yet." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Confirmations" description="Queued email confirmations for orders, enquiries, and subscriptions." count={confirmations.length}>
            <div className="grid gap-3">
              {confirmations.map((confirmation) => (
                <article key={confirmation.id} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{confirmation.template}</p>
                      <p className="mt-1 font-semibold text-primary">{confirmation.subject}</p>
                      <p className="mt-1 text-sm text-surface-muted">{confirmation.recipientEmail}</p>
                    </div>
                    <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                      {confirmation.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-surface-muted">{confirmation.preview}</p>
                  <p className="mt-2 text-xs text-surface-muted">
                    {confirmation.sourceKind} · {formatDate(confirmation.createdAt)}
                  </p>
                </article>
              ))}
              {!confirmations.length ? <EmptyState label="No confirmation rows yet." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Analytics" description="Page views and conversion hooks captured from the storefront." count={analyticsEvents.length}>
            <div className="grid gap-3">
              {analyticsEvents.map((event) => (
                <article key={event.id} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{event.eventName}</p>
                      <p className="mt-1 font-semibold text-primary">{event.path || "No path"}</p>
                      <p className="mt-1 text-sm text-surface-muted">{event.source}</p>
                    </div>
                    <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                      {event.sessionId || "no-session"}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-surface-muted">{formatDate(event.createdAt)}</p>
                </article>
              ))}
              {!analyticsEvents.length ? <EmptyState label="No analytics events yet." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Inventory" description="Stock levels and active flags for launch-day products." count={products.length}>
            <div className="grid gap-3">
              {products.map((product) => (
                <article key={product.slug} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{product.collection}</p>
                      <p className="mt-1 font-semibold text-primary">{product.name}</p>
                      <p className="mt-1 text-sm text-surface-muted">{product.slug}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                        {product.available ? `${product.stockQuantity} in stock` : "Sold out"}
                      </span>
                      <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                        {product.featured ? "Featured" : "Catalog"}
                      </span>
                    </div>
                  </div>
                  <form action={`/api/admin/products/${product.slug}/inventory`} method="post" className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Stock</span>
                      <input
                        name="stock_quantity"
                        type="number"
                        min={0}
                        defaultValue={product.stockQuantity}
                        className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                      />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Active</span>
                      <select
                        name="active"
                        defaultValue={product.active ? "true" : "false"}
                        className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </label>
                    <button type="submit" className="self-end rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
                      Save
                    </button>
                  </form>
                </article>
              ))}
              {!products.length ? <EmptyState label="No products found." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Delivery rules" description="Delivery and self-collection fees used by checkout." count={deliveryRules.length}>
            <div className="grid gap-3">
              {deliveryRules.map((rule) => (
                <article key={rule.slug} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{rule.method}</p>
                      <p className="mt-1 font-semibold text-primary">{rule.title}</p>
                      <p className="mt-1 text-sm text-surface-muted">{rule.description}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.22em] text-secondary">Minimum {rule.minOrder.toFixed(2)}</p>
                    </div>
                    <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                      {rule.active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <form action={`/api/admin/delivery-rules/${rule.slug}`} method="post" className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Fee</span>
                      <input
                        name="fee"
                        type="number"
                        min={0}
                        step="0.01"
                        defaultValue={rule.fee}
                        className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                      />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Active</span>
                      <select
                        name="active"
                        defaultValue={rule.active ? "true" : "false"}
                        className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </label>
                    <button type="submit" className="self-end rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
                      Save
                    </button>
                  </form>
                </article>
              ))}
              {!deliveryRules.length ? <EmptyState label="No delivery rules found." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Architecture" description="What this storefront is currently wired to." count={5}>
            <div className="space-y-3 text-sm leading-6 text-surface-muted">
              <p>• Next.js App Router storefront with a shared shell and route-specific pages.</p>
              <p>• Dedicated Postgres tables for products, orders, order items, enquiries, and subscribers.</p>
              <p>• PDF-derived menu content and extracted images in `public/menu`.</p>
              <p>• Order and enquiry flows submit directly to server routes and write real rows.</p>
              <p>• Slack reporting and admin visibility are layered on top, not mixed into the storefront.</p>
            </div>
          </AdminPanel>

          <AdminPanel title="Latest activity" description="Most recent rows by source." count={3}>
            <div className="space-y-3 text-sm text-surface-muted">
              {snapshot.latestOrder ? <ActivityRow label="Latest order" value={`${snapshot.latestOrder.customerName} · ${snapshot.latestOrder.status}`} /> : null}
              {snapshot.latestEnquiry ? (
                <ActivityRow label="Latest enquiry" value={`${snapshot.latestEnquiry.customerName} · ${snapshot.latestEnquiry.serviceType}`} />
              ) : null}
              {snapshot.latestSubscriber ? (
                <ActivityRow label="Latest subscriber" value={`${snapshot.latestSubscriber.email} · ${snapshot.latestSubscriber.name || "No name"}`} />
              ) : null}
              {!snapshot.latestOrder && !snapshot.latestEnquiry && !snapshot.latestSubscriber ? <EmptyState label="No recent activity yet." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Audit trail" description="Trace events captured from orders, auth, and admin actions." count={audits.length}>
            <div className="grid gap-3">
              {audits.map((event) => (
                <article key={event.id} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{event.source}</p>
                      <p className="mt-1 font-semibold text-primary">{event.eventType}</p>
                    </div>
                    <p className="text-xs uppercase tracking-[0.25em] text-secondary">{event.status}</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-surface-muted">{event.summary}</p>
                  <p className="mt-2 text-xs text-surface-muted">{formatDate(event.createdAt)}</p>
                </article>
              ))}
              {!audits.length ? <EmptyState label="No audit events yet." /> : null}
            </div>
          </AdminPanel>

          <AdminPanel title="Backups" description="Local backup and restore state for the chilli database." count={recovery.hasBackups ? 1 : 0}>
            <div className="grid gap-3">
              {recovery.hasBackups && recovery.manifest ? (
                <article className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Latest backup</p>
                  <p className="mt-1 font-semibold text-primary">{recovery.manifest.latest_backup}</p>
                  <p className="mt-1 text-sm text-surface-muted">
                    {recovery.manifest.database} · {recovery.manifest.latest_backup_size.toLocaleString()} bytes
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-secondary">{recovery.manifest.created_at}</p>
                  <p className="mt-2 text-sm text-surface-muted">Backup directory: {recovery.backupDir}</p>
                </article>
              ) : (
                <EmptyState label="No backup manifest found yet. Run the backup script to create one." />
              )}
            </div>
          </AdminPanel>

          <div className="rounded-[2rem] bg-[#f5e3dc] p-6 shadow-sm sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Website</p>
            <h2 className="mt-2 font-display text-3xl text-primary">Storefront link</h2>
            <a
              href="http://localhost:3001"
              className="mt-4 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white"
            >
              Open site
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-[1.75rem] bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">{label}</p>
      <p className="mt-3 text-4xl font-black tracking-tight text-primary">{value}</p>
      <p className="mt-3 text-sm leading-6 text-surface-muted">{detail}</p>
    </div>
  );
}

function AdminPanel({
  title,
  description,
  count,
  children,
}: {
  title: string;
  description: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">{title}</p>
          <p className="mt-2 text-sm leading-6 text-surface-muted">{description}</p>
        </div>
        <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold text-primary">{count}</span>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function ActivityRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
      <span className="font-semibold text-primary">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function AttentionRow({ label, title, detail }: { label: string; title: string; detail: string }) {
  return (
    <article className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{label}</p>
      <p className="mt-1 font-semibold text-primary">{title}</p>
      <p className="mt-1 text-sm text-surface-muted">{detail}</p>
    </article>
  );
}

function EmptyState({ label }: { label: string }) {
  return <p className="rounded-[1.25rem] border border-dashed border-[rgba(144,111,107,0.18)] px-4 py-6 text-sm text-surface-muted">{label}</p>;
}
