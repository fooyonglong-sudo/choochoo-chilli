import type { ReactNode } from "react";
import { unstable_noStore as noStore } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { AdminDeleteForm } from "@/components/admin-delete-form";
import { OrdersTable, EnquiriesTable } from "./admin-tables";
import { ReviewStatusForm } from "./review-status-form";
import {
  getSiteSettings,
  getStorefrontSnapshot,
  listAdminCustomerReviews,
  listAdminDeliveryRules,
  listAdminEnquiries,
  listAdminOrders,
  listAdminProducts,
  listAdminSubscribers,
} from "@/lib/chilli-data";
import { bentoMinimumSettingKey, festiveBentoSets, parseBentoMinimumOrder } from "@/lib/menu";

const orderStatuses = ["new", "prepared", "completed"];
const enquiryStatuses = ["new", "prepared", "completed"];
const completedTypes = ["all", "orders", "enquiries"] as const;

function normalizeOrderStatus(value: string) {
  if (value === "fulfilled" || value === "completed") return "completed";
  if (value === "prepared") return "prepared";
  return "new";
}

function normalizeEnquiryStatus(value: string) {
  if (value === "closed" || value === "completed") return "completed";
  if (value === "quoted" || value === "confirmed" || value === "reviewing" || value === "prepared") return "prepared";
  return "new";
}

function formatStatusLabel(value: string) {
  if (value === "new") return "New";
  if (value === "prepared") return "Prepared";
  if (value === "completed") return "Completed / Delivered";
  return value.replaceAll("_", " ");
}

function formatPaymentMode(value: string) {
  if (value === "paylah") return "PayLah";
  if (value === "apple_pay") return "Apple Pay";
  if (value === "card" || value === "credit_card") return "Credit Card";
  if (value === "intent-only") return "Order Intent";
  return value.replaceAll("_", " ").replaceAll("-", " ");
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-SG", {
    style: "currency",
    currency: "SGD",
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-SG", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function formatDateShort(value: string | Date | null | undefined) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-SG", { dateStyle: "short" }).format(date);
}

function parseEnquiryPhone(message: string) {
  const match = message.match(/Phone:\s*(\d{8})/i);
  return match?.[1] ?? "—";
}

function buildCompletedOrderStats(orders: Awaited<ReturnType<typeof listAdminOrders>>) {
  const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
  const monthMap = new Map<string, { label: string; sales: number; orders: number }>();

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setMonth(date.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const label = new Intl.DateTimeFormat("en-SG", { month: "short" }).format(date);
    monthMap.set(key, { label, sales: 0, orders: 0 });
  }

  let totalSales = 0;

  for (const order of orders) {
    const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const total = subtotal + (order.deliveryFee ?? 0);
    totalSales += total;

    const createdAt = new Date(order.createdAt);
    const key = `${createdAt.getFullYear()}-${createdAt.getMonth()}`;
    const month = monthMap.get(key);
    if (month) {
      month.sales += total;
      month.orders += 1;
    }

    for (const item of order.items) {
      const name = item.productName ?? item.productSlug;
      const current = productMap.get(name) ?? { name, quantity: 0, revenue: 0 };
      current.quantity += item.quantity;
      current.revenue += item.quantity * item.unitPrice;
      productMap.set(name, current);
    }
  }

  const productBreakdown = Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue);
  const monthlyTrend = Array.from(monthMap.values());

  return {
    totalSales,
    averageOrderValue: orders.length ? totalSales / orders.length : 0,
    completedCount: orders.length,
    topProduct: productBreakdown[0],
    productBreakdown,
    monthlyTrend,
  };
}

function buildEnquiryMonthlyTrend(enquiries: Awaited<ReturnType<typeof listAdminEnquiries>>) {
  type Month = { label: string; count: number };
  const monthKeys: string[] = [];
  const labels = new Map<string, string>();

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setMonth(date.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const label = new Intl.DateTimeFormat("en-SG", { month: "short" }).format(date);
    monthKeys.push(key);
    labels.set(key, label);
  }

  const makeMonthMap = () =>
    new Map<string, Month>(monthKeys.map((key) => [key, { label: labels.get(key) ?? key, count: 0 }]));
  const bentoMap = makeMonthMap();
  const cateringMap = makeMonthMap();

  for (const enquiry of enquiries) {
    const createdAt = new Date(enquiry.createdAt);
    const key = `${createdAt.getFullYear()}-${createdAt.getMonth()}`;
    const isBento = enquiry.serviceType.toLowerCase().includes("bento");
    const target = isBento ? bentoMap : cateringMap;
    const month = target.get(key);
    if (month) {
      month.count += 1;
    }
  }

  const bentoTrend = monthKeys.map((k) => bentoMap.get(k)!);
  const cateringTrend = monthKeys.map((k) => cateringMap.get(k)!);

  return { bentoTrend, cateringTrend };
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams?: Promise<{
    error?: string;
    inventory_error?: string;
    settings_saved?: string;
    section?: string;
    completed_type?: string;
  }>;
}) {
  noStore();
  const params = (await searchParams) ?? {};
  const authenticated = await isAdminAuthenticated();

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-3xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full rounded-[2rem] bg-white p-8 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Admin</p>
          <h1 className="mt-2 font-display text-5xl tracking-tight">Choo Choo Chilli — Operations</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-surface-muted">
            Log in to review orders, enquiries, and newsletter signups.
          </p>
          {params.error ? (
            <p className="mt-4 rounded-[1.25rem] bg-[#f8e8e3] px-4 py-3 text-sm font-semibold text-primary">Invalid admin password.</p>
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
        </div>
      </div>
    );
  }

  const [snapshot, orders, enquiries, subscribers, products, deliveryRules, siteSettings, customerReviews] = await Promise.all([
    getStorefrontSnapshot(),
    listAdminOrders(50),
    listAdminEnquiries(50),
    listAdminSubscribers(20),
    listAdminProducts(10),
    listAdminDeliveryRules(10),
    getSiteSettings(),
    listAdminCustomerReviews(50).catch(() => []),
  ]);

  const newOrders = orders.filter((order) => normalizeOrderStatus(order.status) === "new");
  const newEnquiries = enquiries.filter((enquiry) => normalizeEnquiryStatus(enquiry.status) === "new");
  const completedOrders = orders.filter((order) => normalizeOrderStatus(order.status) === "completed");
  const completedEnquiries = enquiries.filter((enquiry) => normalizeEnquiryStatus(enquiry.status) === "completed");
  const completedStats = buildCompletedOrderStats(completedOrders);
  const enquiryTrend = buildEnquiryMonthlyTrend(enquiries);
  const serviceMix = Object.entries(
    enquiries.reduce<Record<string, number>>((acc, enquiry) => {
      const key = enquiry.serviceType;
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const section =
    params.section === "orders" || params.section === "inventory" || params.section === "completed" || params.section === "reviews"
      ? params.section
      : "overview";
  const completedType = completedTypes.includes((params.completed_type as (typeof completedTypes)[number]) ?? "all")
    ? ((params.completed_type as (typeof completedTypes)[number]) ?? "all")
    : "all";

  const deliveryRule = deliveryRules.find((rule) => rule.method === "delivery");
  const selfCollectionRule = deliveryRules.find((rule) => rule.method === "self-collection");
  const pickupPrimaryName = siteSettings.pickup_primary_name || "Main pickup point";
  const pickupPrimaryAddress = siteSettings.pickup_primary_address || "";
  const pickupPrimaryTimes = siteSettings.pickup_primary_times || "";
  const pickupSecondaryEnabled = siteSettings.pickup_secondary_enabled === "true";
  const pickupSecondaryName = siteSettings.pickup_secondary_name || "";
  const pickupSecondaryAddress = siteSettings.pickup_secondary_address || "";
  const pickupSecondaryTimes = siteSettings.pickup_secondary_times || "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Admin</p>
          <h1 className="mt-2 font-display text-4xl tracking-tight">Choo Choo Chilli — Operations</h1>
          <p className="mt-2 text-base leading-7 text-surface-muted">Your orders and enquiries tracker.</p>
        </div>
        <form action="/api/admin/logout" method="post">
          <button type="submit" className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-5 py-3 text-sm font-semibold text-primary">
            Log out
          </button>
        </form>
      </div>

      <section className="mt-6 flex flex-wrap gap-3">
        <AdminFilterChip href="/admin" label="Overview" active={section === "overview"} />
        <AdminFilterChip href="/admin?section=orders" label="Orders & Enquiries" active={section === "orders"} />
        <AdminFilterChip href="/admin?section=reviews" label="Customer Reviews" active={section === "reviews"} />
        <AdminFilterChip href="/admin?section=inventory" label="Inventory & Delivery settings" active={section === "inventory"} />
        <AdminFilterChip href="/admin?section=completed" label="Completed" active={section === "completed"} />
      </section>

      {params.inventory_error ? (
        <p className="mt-6 rounded-[1.25rem] bg-[#f8e8e3] px-4 py-3 text-sm font-semibold text-primary">Inventory update failed.</p>
      ) : null}
      {params.settings_saved ? (
        <p className="mt-6 rounded-[1.25rem] bg-[#eef5ed] px-4 py-3 text-sm font-semibold text-[#2f6b3d]">Settings saved.</p>
      ) : null}

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <MetricCard label="New Orders" value={String(newOrders.length)} detail="Orders waiting for action" />
        <MetricCard label="New Enquiries" value={String(newEnquiries.length)} detail="Enquiries waiting for action" />
        <MetricCard label="Subscribers" value={String(snapshot.subscriberCount)} detail="Newsletter signups" />
      </section>

      {section === "overview" ? (
        <div className="mt-10 grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
          <div className="grid gap-6">
            <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Sales dashboard</p>
              <h2 className="mt-2 font-display text-3xl text-primary">Completed orders snapshot</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <DashboardStat title="Total sales" value={formatMoney(completedStats.totalSales)} detail={`${completedStats.completedCount} completed orders`} />
                <DashboardStat title="Avg / order" value={formatMoney(completedStats.averageOrderValue)} detail="Average completed order value" />
                <DashboardStat title="Top product" value={completedStats.topProduct?.name || "—"} detail={completedStats.topProduct ? `${completedStats.topProduct.quantity} jars sold` : "No completed sales yet"} />
                <DashboardStat title="Completed enquiries" value={String(completedEnquiries.length)} detail="Finished private dining and bento leads" />
              </div>
            </section>

            <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Monthly trend</p>
              <h2 className="mt-2 font-display text-3xl text-primary">Orders and enquiry trend</h2>
              <div className="mt-6 grid gap-5 xl:grid-cols-3">
                <MonthlyTrendChart
                  title="Chilli jar orders"
                  description="Completed jar order sales by month."
                  entries={completedStats.monthlyTrend.map((month) => ({
                    label: month.label,
                    value: month.sales,
                    valueLabel: formatMoney(month.sales),
                    detail: `${month.orders} orders`,
                  }))}
                  barColor="#8f1d14"
                />
                <MonthlyTrendChart
                  title="Bento sets"
                  description="Bento enquiry volume by month."
                  entries={enquiryTrend.bentoTrend.map((month) => ({
                    label: month.label,
                    value: month.count,
                    valueLabel: `${month.count}`,
                    detail: `${month.count} enquiries`,
                  }))}
                  barColor="#d47a38"
                />
                <MonthlyTrendChart
                  title="Catering / private dining"
                  description="Catering enquiry volume by month."
                  entries={enquiryTrend.cateringTrend.map((month) => ({
                    label: month.label,
                    value: month.count,
                    valueLabel: `${month.count}`,
                    detail: `${month.count} enquiries`,
                  }))}
                  barColor="#2f6b3d"
                />
              </div>
            </section>
          </div>

          <div className="grid gap-6">
            <AdminPanel title="Product breakdown" description="Revenue split across completed jar orders." count={completedStats.productBreakdown.length}>
              <div className="space-y-4">
                {completedStats.productBreakdown.length ? (
                  completedStats.productBreakdown.map((product) => {
                    const maxRevenue = Math.max(...completedStats.productBreakdown.map((entry) => entry.revenue), 1);
                    const width = `${Math.max((product.revenue / maxRevenue) * 100, 12)}%`;
                    return (
                      <div key={product.name} className="space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="font-semibold text-primary">{product.name}</p>
                            <p className="text-sm text-surface-muted">{product.quantity} jars sold</p>
                          </div>
                          <p className="font-semibold text-primary">{formatMoney(product.revenue)}</p>
                        </div>
                        <div className="h-3 rounded-full bg-[#fcf4f1]">
                          <div className="h-3 rounded-full bg-primary/85" style={{ width }} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <EmptyState label="No completed order sales yet." />
                )}
              </div>
            </AdminPanel>

            <AdminPanel title="Enquiry mix" description="Which enquiries are coming in the most." count={serviceMix.length}>
              <div className="space-y-4">
                {serviceMix.length ? (
                  serviceMix.map(([label, count]) => {
                    const maxCount = Math.max(...serviceMix.map((entry) => entry[1]), 1);
                    const width = `${Math.max((count / maxCount) * 100, 12)}%`;
                    return (
                      <div key={label} className="space-y-2">
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-semibold text-primary">{label}</p>
                          <p className="text-sm text-surface-muted">{count} enquiries</p>
                        </div>
                        <div className="h-3 rounded-full bg-[#fcf4f1]">
                          <div className="h-3 rounded-full bg-secondary/80" style={{ width }} />
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <EmptyState label="No enquiries yet." />
                )}
              </div>
            </AdminPanel>

            <AdminPanel title="Subscribers" description="Latest newsletter signups." count={subscribers.length}>
              <div className="grid gap-3">
                {subscribers.map((subscriber) => (
                  <article key={subscriber.id} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3">
                    <p className="font-semibold text-primary">{subscriber.email}</p>
                    <p className="text-sm text-surface-muted">{subscriber.name || "No name"} · {formatDate(subscriber.createdAt)}</p>
                  </article>
                ))}
                {!subscribers.length ? <EmptyState label="No subscribers yet." /> : null}
              </div>
            </AdminPanel>
          </div>
        </div>
      ) : null}

      {section === "orders" ? (
        <div className="mt-10 grid gap-6">
          <RecordPanel title="Bento & Private Dining Enquiries" description="Filter by status or service type. Click 'View message' to read the full enquiry." count={enquiries.length}>
            <EnquiriesTable enquiries={enquiries} redirectTo="/admin?section=orders" />
          </RecordPanel>

          <RecordPanel title="Chilli Jar Orders" description="Filter by status or payment mode. Key details are shown in bold." count={orders.length}>
            <OrdersTable orders={orders} products={products} redirectTo="/admin?section=orders" />
          </RecordPanel>
        </div>
      ) : null}

      {section === "reviews" ? (
        <div className="mt-10 grid gap-6">
          <RecordPanel title="Customer Reviews" description="Approve reviews to show them publicly, or hide reviews you do not want displayed." count={customerReviews.length}>
            <div className="grid gap-4">
              {customerReviews.map((review) => (
                <article key={review.id} className={`rounded-[1.5rem] border px-4 py-4 ${review.status === "pending" ? "border-[#e5c7be] bg-[#fff8f4]" : "border-[rgba(144,111,107,0.14)] bg-white"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{formatDate(review.createdAt)}</p>
                      <h3 className="mt-1 text-xl font-black tracking-tight text-primary">{review.customerName}</h3>
                      <p className="mt-1 text-sm text-surface-muted">{review.customerEmail || "No email"}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                        {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                      </span>
                      <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                        {review.status}
                      </span>
                    </div>
                  </div>
                  <p className="mt-4 rounded-[1.25rem] bg-[#fcf4f1] px-4 py-3 text-sm leading-7 text-surface-muted">{review.comment}</p>
                  <div className="mt-4">
                    <ReviewStatusForm
                      reviewId={review.id}
                      currentStatus={review.status}
                      customerName={review.customerName}
                    />
                  </div>
                </article>
              ))}
              {!customerReviews.length ? <EmptyState label="No customer reviews yet." /> : null}
            </div>
          </RecordPanel>
        </div>
      ) : null}

      {section === "inventory" ? (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <AdminPanel title="Jar prices & availability" description="Update each small and large jar price, or turn a jar off if you want to stop taking orders. Thai Spicy Chilli has a small jar only." count={products.length}>
            <div className="grid gap-3">
              {products.map((product) => (
                <article key={product.slug} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{product.collection}</p>
                      <p className="mt-1 font-semibold text-primary">{product.name}</p>
                      <p className="mt-1 text-sm text-surface-muted">{product.slug}</p>
                    </div>
                  </div>
                  <form action={`/api/admin/products/${product.slug}/inventory`} method="post" className="mt-4 grid gap-3">
                    <input type="hidden" name="redirect_to" value="/admin?section=inventory&settings_saved=1" />
                    <input type="hidden" name="stock_quantity" value={product.stockQuantity} />
                    <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                      <label className="grid gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Price (SGD)</span>
                        <input
                          name="price"
                          type="number"
                          min={0}
                          step="0.01"
                          defaultValue={product.price}
                          className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                        />
                      </label>
                      <label className="grid gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Accepting orders</span>
                        <select
                          name="active"
                          defaultValue={product.active ? "true" : "false"}
                          className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                        >
                          <option value="true">Accepting orders</option>
                          <option value="false">Out of stock</option>
                        </select>
                      </label>
                      <button type="submit" className="self-end rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
                        Save
                      </button>
                    </div>
                  </form>
                </article>
              ))}
              {!products.length ? <EmptyState label="No products found." /> : null}
            </div>
          </AdminPanel>

          <div className="grid gap-6">
            <AdminPanel title="Bento set prices & minimums" description="Change the price and minimum order shown on the bento order form." count={festiveBentoSets.length}>
              <form action="/api/admin/settings" method="post" className="grid gap-3">
                <input type="hidden" name="redirect_to" value="/admin?section=inventory&settings_saved=1" />
                {festiveBentoSets.map((set) => {
                  const minimum = parseBentoMinimumOrder(siteSettings[bentoMinimumSettingKey(set.slug)], set.minimumOrder);
                  return (
                    <div key={set.slug} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{set.title}</p>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="grid gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Price shown</span>
                          <input
                            name={`bento_price_${set.slug}`}
                            defaultValue={siteSettings[`bento_price_${set.slug}`] ?? set.price}
                            placeholder={set.price}
                            className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                          />
                        </label>
                        <label className="grid gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Minimum order</span>
                          <input
                            name={bentoMinimumSettingKey(set.slug)}
                            type="number"
                            min={1}
                            step={1}
                            defaultValue={minimum}
                            placeholder={String(set.minimumOrder)}
                            className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
                <button type="submit" className="justify-self-start rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
                  Save bento settings
                </button>
              </form>
            </AdminPanel>

            <AdminPanel title="Delivery settings" description="Set the minimum basket and delivery fee." count={deliveryRule ? 1 : 0}>
              {deliveryRule ? (
                <form action={`/api/admin/delivery-rules/${deliveryRule.slug}`} method="post" className="grid gap-4 rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <input type="hidden" name="redirect_to" value="/admin?section=inventory&settings_saved=1" />
                  <input type="hidden" name="active" value={deliveryRule.active ? "true" : "false"} />
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Delivery</p>
                    <p className="mt-1 font-semibold text-primary">{deliveryRule.title}</p>
                    <p className="mt-1 text-sm text-surface-muted">{deliveryRule.description}</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Minimum order</span>
                      <input name="min_order" type="number" min={0} step="0.01" defaultValue={deliveryRule.minOrder} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Delivery fee</span>
                      <input name="fee" type="number" min={0} step="0.01" defaultValue={deliveryRule.fee} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                  </div>
                  <button type="submit" className="justify-self-start rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">Save delivery settings</button>
                </form>
              ) : (
                <EmptyState label="No delivery rule found." />
              )}
            </AdminPanel>

            <AdminPanel title="Self-collection" description="Set the pickup place and timing. Add a second collection point if needed." count={pickupSecondaryEnabled ? 2 : 1}>
              <form action="/api/admin/settings" method="post" className="grid gap-4">
                <input type="hidden" name="redirect_to" value="/admin?section=inventory&settings_saved=1" />
                <div className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Main pickup point</p>
                  <div className="mt-4 grid gap-3">
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Location name</span>
                      <input name="pickup_primary_name" defaultValue={pickupPrimaryName} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Address</span>
                      <textarea name="pickup_primary_address" defaultValue={pickupPrimaryAddress} rows={3} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Collection times</span>
                      <input name="pickup_primary_times" defaultValue={pickupPrimaryTimes} placeholder="Example: Mon-Sat, 2pm-6pm" className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                  </div>
                </div>

                <div className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Second pickup point</span>
                      <select name="pickup_secondary_enabled" defaultValue={pickupSecondaryEnabled ? "true" : "false"} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none">
                        <option value="false">Not in use</option>
                        <option value="true">Use second pickup point</option>
                      </select>
                    </label>
                    <div className="rounded-[1.25rem] bg-[#fcf4f1] px-4 py-3 text-sm text-surface-muted">
                      Use this if she wants customers to collect from your house or another backup location.
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3">
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Second location name</span>
                      <input name="pickup_secondary_name" defaultValue={pickupSecondaryName} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Second address</span>
                      <textarea name="pickup_secondary_address" defaultValue={pickupSecondaryAddress} rows={3} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                    <label className="grid gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Second collection times</span>
                      <input name="pickup_secondary_times" defaultValue={pickupSecondaryTimes} placeholder="Example: Fri-Sun, 12pm-4pm" className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
                    </label>
                  </div>
                </div>

                <div className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-4 text-sm text-surface-muted">
                  <p className="font-semibold text-primary">{selfCollectionRule?.title || "Self-collection"}</p>
                  <p className="mt-1">{selfCollectionRule?.description || "Collect from the kitchen or agreed pickup point with no delivery fee."}</p>
                </div>

                <button type="submit" className="justify-self-start rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">Save self-collection settings</button>
              </form>
            </AdminPanel>
          </div>
        </div>
      ) : null}

      {section === "completed" ? (
        <>
          <section className="mt-10 flex flex-wrap items-center gap-3">
            <AdminFilterChip href="/admin?section=completed&completed_type=all" label="All completed" active={completedType === "all"} />
            <AdminFilterChip href="/admin?section=completed&completed_type=orders" label="Completed orders" active={completedType === "orders"} />
            <AdminFilterChip href="/admin?section=completed&completed_type=enquiries" label="Completed enquiries" active={completedType === "enquiries"} />
          </section>

          <section className="mt-6 rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap gap-3 text-sm">
              <DashboardBadge label="Completed orders" value={String(completedOrders.length)} />
              <DashboardBadge label="Completed enquiries" value={String(completedEnquiries.length)} />
              <DashboardBadge label="Completed order sales" value={formatMoney(completedStats.totalSales)} />
            </div>
          </section>

          <div className="mt-6 grid gap-6">
            {completedType !== "enquiries" ? (
              <RecordPanel title="Completed jar orders" description="Finished orders and delivery history." count={completedOrders.length}>
                <OrdersTable orders={completedOrders} products={products} redirectTo={`/admin?section=completed&completed_type=${completedType}`} />
              </RecordPanel>
            ) : null}
            {completedType !== "orders" ? (
              <RecordPanel title="Completed enquiries" description="Enquiries that have already been completed." count={completedEnquiries.length}>
                <EnquiriesTable enquiries={completedEnquiries} redirectTo={`/admin?section=completed&completed_type=${completedType}`} />
              </RecordPanel>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}

function OrderCard({
  order,
  redirectTo,
}: {
  order: Awaited<ReturnType<typeof listAdminOrders>>[number];
  redirectTo: string;
}) {
  const normalizedStatus = normalizeOrderStatus(order.status);
  const subtotal = order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const total = subtotal + (order.deliveryFee ?? 0);

  return (
    <article className={`rounded-[1.5rem] border px-4 py-4 ${normalizedStatus === "new" ? "border-[#e5c7be] bg-[#fff8f4]" : "border-[rgba(144,111,107,0.14)] bg-white"}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{formatDate(order.createdAt)}</p>
          <h3 className="mt-1 text-xl font-black tracking-tight text-primary">{order.customerName}</h3>
          <p className="mt-1 text-sm text-surface-muted">{order.customerPhone || "—"} · {order.customerEmail}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">{formatPaymentMode(order.paymentMode)}</span>
          <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">{formatMoney(total)}</span>
        </div>
      </div>

      <div className="mt-4 rounded-[1.25rem] bg-[#fcf4f1] px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Items</p>
        <ul className="mt-2 space-y-1 text-sm leading-6 text-surface-ink">
          {order.items.map((item) => (
            <li key={`${order.id}-${item.productSlug}`}>{item.productName ?? item.productSlug} ×{item.quantity}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form action={`/api/admin/orders/${order.id}/status`} method="post" className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="redirect_to" value={redirectTo} />
          <select name="status" defaultValue={normalizedStatus} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none">
            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {formatStatusLabel(status)}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">Save</button>
        </form>
        <AdminDeleteForm
          action={`/api/admin/orders/${order.id}/delete`}
          redirectTo={redirectTo}
          confirmMessage={`Delete order from ${order.customerName}? This cannot be undone.`}
        />
      </div>
    </article>
  );
}

function EnquiryCard({
  enquiry,
  redirectTo,
}: {
  enquiry: Awaited<ReturnType<typeof listAdminEnquiries>>[number];
  redirectTo: string;
}) {
  const normalizedStatus = normalizeEnquiryStatus(enquiry.status);
  return (
    <article className={`rounded-[1.5rem] border px-4 py-4 ${normalizedStatus === "new" ? "border-[#e5c7be] bg-[#fff8f4]" : "border-[rgba(144,111,107,0.14)] bg-white"}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{formatDate(enquiry.createdAt)}</p>
          <h3 className="mt-1 text-xl font-black tracking-tight text-primary">{enquiry.customerName}</h3>
          <p className="mt-1 text-sm text-surface-muted">{parseEnquiryPhone(enquiry.message)} · {enquiry.customerEmail}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">{enquiry.serviceType}</span>
          <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">{enquiry.guestCount} pax</span>
          <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">{formatDateShort(enquiry.eventDate)}</span>
        </div>
      </div>

      <div className="mt-4 rounded-[1.25rem] bg-[#fcf4f1] px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Message</p>
        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-surface-ink">{enquiry.message || "—"}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <form action={`/api/admin/enquiries/${enquiry.id}/status`} method="post" className="flex flex-wrap items-center gap-3">
          <input type="hidden" name="redirect_to" value={redirectTo} />
          <select name="status" defaultValue={normalizedStatus} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none">
            {enquiryStatuses.map((status) => (
              <option key={status} value={status}>
                {formatStatusLabel(status)}
              </option>
            ))}
          </select>
          <button type="submit" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">Save</button>
        </form>
        <AdminDeleteForm
          action={`/api/admin/enquiries/${enquiry.id}/delete`}
          redirectTo={redirectTo}
          confirmMessage={`Delete enquiry from ${enquiry.customerName}? This cannot be undone.`}
        />
      </div>
    </article>
  );
}

function AdminFilterChip({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <a
      href={href}
      className={`inline-flex rounded-full px-5 py-3 text-sm font-semibold transition ${active ? "bg-primary text-white" : "border border-[rgba(144,111,107,0.2)] bg-white text-primary"}`}
    >
      {label}
    </a>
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

function DashboardStat({ title, value, detail }: { title: string; value: string; detail: string }) {
  return (
    <div className="min-w-0 rounded-[1.5rem] border border-[rgba(144,111,107,0.14)] px-4 py-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-secondary">{title}</p>
      <p className="mt-2 break-words text-2xl font-black leading-tight tracking-tight text-primary sm:text-[1.65rem]">
        {value}
      </p>
      <p className="mt-2 text-sm leading-5 text-surface-muted">{detail}</p>
    </div>
  );
}

function MonthlyTrendChart({
  title,
  description,
  entries,
  barColor,
}: {
  title: string;
  description: string;
  entries: { label: string; value: number; valueLabel: string; detail: string }[];
  barColor: string;
}) {
  const maxValue = Math.max(...entries.map((entry) => entry.value), 1);

  return (
    <div className="rounded-[1.75rem] border border-[rgba(144,111,107,0.14)] p-4">
      <div>
        <h3 className="text-lg font-black tracking-tight text-primary">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-surface-muted">{description}</p>
      </div>
      <div className="mt-5 grid grid-cols-6 gap-2">
        {entries.map((entry) => {
          const height = `${Math.max((entry.value / maxValue) * 150, entry.value > 0 ? 22 : 8)}px`;
          return (
            <div key={entry.label} className="flex flex-col items-center gap-3">
              <div className="flex h-44 w-full items-end justify-center rounded-[1.25rem] bg-[#fcf4f1] px-2 py-3">
                <div className="w-full rounded-[0.85rem]" style={{ height, backgroundColor: barColor }} />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-primary">{entry.label}</p>
                <p className="text-[11px] text-surface-muted">{entry.valueLabel}</p>
                <p className="text-[11px] text-surface-muted">{entry.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DashboardBadge({ label, value }: { label: string; value: string }) {
  return <span className="rounded-full bg-[#f6ebe8] px-4 py-2 font-semibold text-primary">{label}: {value}</span>;
}

function AdminPanel({ title, description, count, children }: { title: string; description: string; count: number; children: ReactNode }) {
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

function RecordPanel({ title, description, count, children }: { title: string; description: string; count: number; children: ReactNode }) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">{title.toLowerCase().includes("order") ? "Orders" : "Enquiries"}</p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-primary">{title}</h2>
          <p className="mt-1 text-sm text-surface-muted">{description}</p>
        </div>
        <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold text-primary">{count}</span>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function EmptyState({ label }: { label: string }) {
  return <p className="rounded-[1.25rem] border border-dashed border-[rgba(144,111,107,0.18)] px-4 py-6 text-sm text-surface-muted">{label}</p>;
}
