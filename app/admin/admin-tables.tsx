"use client";

import { useState, useMemo } from "react";
import { AdminDeleteForm } from "@/components/admin-delete-form";
import { OrderStatusForm } from "./order-status-form";
import type { AdminOrderRecord, AdminEnquiryRecord, AdminProductRecord } from "@/lib/chilli-data";
import { menuSections } from "@/lib/menu";

const enquiryStatuses = ["new", "prepared", "completed", "delete"];
const preparedMenuItems = menuSections.flatMap((section) => section.items);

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
  if (value === "delete") return "Delete permanently";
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

function buildWhatsAppUrl(phone: string | null | undefined) {
  const digits = phone?.replace(/\D+/g, "") ?? "";
  if (!digits) return null;
  return `https://wa.me/${digits}`;
}

function parseDeliveryAddress(message: string) {
  const match = message.match(/(?:Delivery address|Address):\s*([^\n]+)/i);
  return match?.[1]?.trim() ?? "—";
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-secondary">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs font-normal normal-case tracking-normal text-primary outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={`border-b border-[rgba(144,111,107,0.15)] bg-[#f9ede8] px-3 py-3 text-left text-[10px] font-semibold uppercase tracking-[0.2em] text-secondary ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={`border-b border-[rgba(144,111,107,0.08)] px-3 py-3 align-top text-sm leading-5 text-primary ${className}`}>
      {children}
    </td>
  );
}

function EnquiryStatusForm({
  enquiry,
  normalizedStatus,
  redirectTo,
}: {
  enquiry: AdminEnquiryRecord;
  normalizedStatus: string;
  redirectTo: string;
}) {
  const [selectedStatus, setSelectedStatus] = useState(normalizedStatus);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const isDelete = selectedStatus === "delete";

  return (
    <form
      action={`/api/admin/enquiries/${enquiry.id}/status`}
      method="post"
      className="grid min-w-[220px] gap-2"
    >
      <input type="hidden" name="redirect_to" value={redirectTo} />
      <div className="flex items-center gap-2">
        <select
          name="status"
          value={selectedStatus}
          onChange={(event) => {
            setSelectedStatus(event.target.value);
            setDeleteConfirmed(false);
          }}
          className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs outline-none"
        >
          {enquiryStatuses.map((s) => (
            <option key={s} value={s}>
              {formatStatusLabel(s)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={isDelete && !deleteConfirmed}
          className="rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
        >
          Save
        </button>
      </div>
      {isDelete ? (
        <label className="flex items-start gap-2 rounded-[1rem] bg-[#f8e8e3] px-3 py-2 text-[11px] font-semibold leading-4 text-primary">
          <input
            type="checkbox"
            checked={deleteConfirmed}
            onChange={(event) => setDeleteConfirmed(event.target.checked)}
            className="mt-0.5"
          />
          <span>Confirm permanent deletion. This only happens after Save.</span>
        </label>
      ) : null}
    </form>
  );
}

function PreparedMenuForm({
  enquiry,
  redirectTo,
}: {
  enquiry: AdminEnquiryRecord;
  redirectTo: string;
}) {
  const formId = `prepared-menu-${enquiry.id}`;

  return (
    <form
      id={formId}
      action={`/api/admin/enquiries/${enquiry.id}/prepared-menu`}
      method="post"
      className="grid min-w-[260px] gap-2"
    >
      <input type="hidden" name="redirect_to" value={redirectTo} />
      <select
        name="prepared_menu_items"
        multiple
        defaultValue={enquiry.preparedMenuItems}
        size={6}
        className="w-full rounded-[1rem] border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs outline-none"
      >
        {preparedMenuItems.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <p className="text-[10px] leading-4 text-surface-muted">Hold Cmd/Ctrl to select multiple dishes.</p>
      <button type="submit" className="w-fit rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white">
        Save menu
      </button>
    </form>
  );
}

function OrderItemsForm({
  order,
  products,
  redirectTo,
}: {
  order: AdminOrderRecord;
  products: AdminProductRecord[];
  redirectTo: string;
}) {
  const orderedQuantities = new Map(order.items.map((item) => [item.productSlug, item.quantity]));
  const productsBySlug = new Map(products.map((product) => [product.slug, product]));
  const missingProducts = order.items.filter((item) => !productsBySlug.has(item.productSlug));

  return (
    <form action={`/api/admin/orders/${order.id}/items`} method="post" className="grid min-w-[280px] gap-2">
      <input type="hidden" name="redirect_to" value={redirectTo} />
      <div className="grid max-h-72 gap-2 overflow-y-auto rounded-[1rem] border border-[rgba(144,111,107,0.14)] bg-white p-3">
        {products.map((product) => {
          const currentQuantity = orderedQuantities.get(product.slug) ?? 0;
          const availableToAdd = product.stockQuantity + currentQuantity;
          return (
            <label key={product.slug} className="grid gap-1 rounded-[0.9rem] bg-[#fbf4f1] px-3 py-2">
              <span className="text-xs font-semibold text-primary">{product.name}</span>
              <span className="text-[10px] text-surface-muted">
                {formatMoney(product.price)} · {availableToAdd} available incl. current order
              </span>
              <input
                name={`quantity__${product.slug}`}
                type="number"
                min={0}
                max={availableToAdd}
                defaultValue={currentQuantity}
                className="w-24 rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs outline-none"
              />
            </label>
          );
        })}
        {missingProducts.map((item) => (
          <label key={item.productSlug} className="grid gap-1 rounded-[0.9rem] bg-[#f8e8e3] px-3 py-2">
            <span className="text-xs font-semibold text-primary">{item.productName ?? item.productSlug}</span>
            <span className="text-[10px] text-surface-muted">Legacy item still attached to this order</span>
            <input
              name={`quantity__${item.productSlug}`}
              type="number"
              min={0}
              defaultValue={item.quantity}
              className="w-24 rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs outline-none"
            />
          </label>
        ))}
      </div>
      <p className="text-[10px] leading-4 text-surface-muted">Set quantity to 0 to remove an item. Stock is adjusted when you save.</p>
      <button type="submit" className="w-fit rounded-full bg-primary px-3 py-2 text-xs font-semibold text-white">
        Save items
      </button>
    </form>
  );
}

function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 3.4A12.5 12.5 0 0 0 5.2 22.2L3.6 28.6l6.6-1.5A12.5 12.5 0 1 0 16 3.4Zm0 22.5c-2 0-3.9-.6-5.5-1.6l-.5-.3-3.2.8.8-3.1-.3-.5A10 10 0 1 1 16 25.9Zm5.7-7.5c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2.1-.4 0-.6-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.3 3.4 1.4 3.6c.2.2 2.5 3.8 6.1 5.3.9.4 1.5.6 2 .7.9.3 1.7.2 2.3.1.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z"
      />
    </svg>
  );
}

export function OrdersTable({
  orders,
  products,
  redirectTo,
}: {
  orders: AdminOrderRecord[];
  products: AdminProductRecord[];
  redirectTo: string;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const paymentModes = useMemo(
    () => Array.from(new Set(orders.map((o) => o.paymentMode))).sort(),
    [orders],
  );

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        if (statusFilter !== "all" && normalizeOrderStatus(o.status) !== statusFilter) return false;
        if (paymentFilter !== "all" && o.paymentMode !== paymentFilter) return false;
        return true;
      }),
    [orders, statusFilter, paymentFilter],
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "all", label: "All statuses" },
            { value: "new", label: "New" },
            { value: "prepared", label: "Prepared" },
            { value: "completed", label: "Completed" },
          ]}
        />
        <FilterSelect
          label="Payment"
          value={paymentFilter}
          onChange={setPaymentFilter}
          options={[
            { value: "all", label: "All payments" },
            ...paymentModes.map((m) => ({ value: m, label: formatPaymentMode(m) })),
          ]}
        />
        <span className="ml-auto text-xs text-surface-muted">
          {filtered.length} of {orders.length} orders
        </span>
      </div>

      <div className="overflow-x-auto rounded-[1.25rem] border border-[rgba(144,111,107,0.14)]">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <Th>Ref #</Th>
              <Th>Date</Th>
              <Th>Name</Th>
              <Th>Phone</Th>
              <Th>WhatsApp</Th>
              <Th>Email</Th>
              <Th>Payment</Th>
              <Th>Amount</Th>
              <Th>Items</Th>
              <Th>Amend items</Th>
              <Th>Delivery</Th>
              <Th>Status</Th>
              <Th>Delete</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => {
              const normalizedStatus = normalizeOrderStatus(order.status);
              const subtotal = order.items.reduce(
                (sum, item) => sum + item.unitPrice * item.quantity,
                0,
              );
              const total = subtotal + (order.deliveryFee ?? 0);
              const isNew = normalizedStatus === "new";
              const whatsAppUrl = buildWhatsAppUrl(order.customerPhone);

              return (
                <tr key={order.id} className={isNew ? "bg-[#fff8f4]" : "bg-white hover:bg-[#fdf6f3]"}>
                  <Td className="whitespace-nowrap font-mono text-xs font-semibold text-secondary">
                    {order.orderNumber || "—"}
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-surface-muted">
                    {formatDate(order.createdAt)}
                  </Td>
                  <Td className="font-semibold">{order.customerName}</Td>
                  <Td>
                    <strong className="font-bold">{order.customerPhone || "—"}</strong>
                  </Td>
                  <Td>
                    {whatsAppUrl ? (
                      <a
                        href={whatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`WhatsApp ${order.customerName}`}
                        aria-label={`WhatsApp ${order.customerName}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition hover:bg-[#1fb456] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
                      >
                        <WhatsAppIcon className="h-5 w-5" />
                      </a>
                    ) : (
                      <span className="text-xs text-surface-muted">—</span>
                    )}
                  </Td>
                  <Td className="text-xs text-surface-muted">{order.customerEmail}</Td>
                  <Td>
                    <span className="rounded-full bg-[#f6ebe8] px-2 py-1 text-[11px] font-semibold text-secondary">
                      {formatPaymentMode(order.paymentMode)}
                    </span>
                  </Td>
                  <Td>
                    <strong className="font-bold text-primary">{formatMoney(total)}</strong>
                  </Td>
                  <Td className="text-xs">
                    {order.items.map((item) => (
                      <div key={`${order.id}-${item.productSlug}`}>
                        {item.productName ?? item.productSlug} ×{item.quantity}
                      </div>
                    ))}
                  </Td>
                  <Td>
                    <OrderItemsForm order={order} products={products} redirectTo={redirectTo} />
                  </Td>
                  <Td className="text-xs">
                    <strong className="font-semibold">
                      {order.deliveryMethod === "delivery" ? "Delivery" : "Self-collection"}
                    </strong>
                    {order.notes ? (
                      <div className="mt-0.5 text-surface-muted">{order.notes}</div>
                    ) : null}
                  </Td>
                  <Td>
                    <OrderStatusForm
                      orderId={order.id}
                      currentStatus={normalizedStatus}
                      customerName={order.customerName}
                      orderNumber={order.orderNumber || ""}
                      redirectTo={redirectTo}
                    />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-surface-muted">
            No orders match the current filters.
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function EnquiriesTable({
  enquiries,
  redirectTo,
}: {
  enquiries: AdminEnquiryRecord[];
  redirectTo: string;
}) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");

  const serviceTypes = useMemo(
    () => Array.from(new Set(enquiries.map((e) => e.serviceType))).sort(),
    [enquiries],
  );

  const filtered = useMemo(
    () =>
      enquiries.filter((e) => {
        if (statusFilter !== "all" && normalizeEnquiryStatus(e.status) !== statusFilter)
          return false;
        if (serviceFilter !== "all" && e.serviceType !== serviceFilter) return false;
        return true;
      }),
    [enquiries, statusFilter, serviceFilter],
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <FilterSelect
          label="Status"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: "all", label: "All statuses" },
            { value: "new", label: "New" },
            { value: "prepared", label: "Prepared" },
            { value: "completed", label: "Completed" },
          ]}
        />
        <FilterSelect
          label="Service"
          value={serviceFilter}
          onChange={setServiceFilter}
          options={[
            { value: "all", label: "All services" },
            ...serviceTypes.map((s) => ({ value: s, label: s })),
          ]}
        />
        <span className="ml-auto text-xs text-surface-muted">
          {filtered.length} of {enquiries.length} enquiries
        </span>
      </div>

      <div className="overflow-x-auto rounded-[1.25rem] border border-[rgba(144,111,107,0.14)]">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              <Th>Ref #</Th>
              <Th>Date</Th>
              <Th>Name</Th>
              <Th>Phone</Th>
              <Th>Email</Th>
              <Th>Service</Th>
              <Th>Pax</Th>
              <Th>Delivery Date</Th>
              <Th>Address</Th>
              <Th>Message</Th>
              <Th>Prepared menu</Th>
              <Th>Others</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((enquiry) => {
              const normalizedStatus = normalizeEnquiryStatus(enquiry.status);
              const isNew = normalizedStatus === "new";
              const phone = parseEnquiryPhone(enquiry.message);
              const address = parseDeliveryAddress(enquiry.message);

              return (
                <tr key={enquiry.id} className={isNew ? "bg-[#fff8f4]" : "bg-white hover:bg-[#fdf6f3]"}>
                  <Td className="whitespace-nowrap font-mono text-xs font-semibold text-secondary">
                    {enquiry.enquiryNumber || "—"}
                  </Td>
                  <Td className="whitespace-nowrap text-xs text-surface-muted">
                    {formatDate(enquiry.createdAt)}
                  </Td>
                  <Td className="font-semibold">{enquiry.customerName}</Td>
                  <Td>
                    <strong className="font-bold">{phone}</strong>
                  </Td>
                  <Td className="text-xs text-surface-muted">{enquiry.customerEmail}</Td>
                  <Td>
                    <span className="rounded-full bg-[#f6ebe8] px-2 py-1 text-[11px] font-semibold text-secondary">
                      {enquiry.serviceType}
                    </span>
                  </Td>
                  <Td>
                    <strong className="font-bold">{enquiry.guestCount} pax</strong>
                  </Td>
                  <Td className="whitespace-nowrap">
                    <strong className="font-bold">{formatDateShort(enquiry.eventDate)}</strong>
                  </Td>
                  <Td className="text-xs">
                    <strong className="font-semibold">{address}</strong>
                  </Td>
                  <Td className="max-w-[220px] text-xs text-surface-muted">
                    <details>
                      <summary className="cursor-pointer list-none text-primary underline decoration-dotted">
                        View message
                      </summary>
                      <p className="mt-2 whitespace-pre-line leading-5">{enquiry.message || "—"}</p>
                    </details>
                  </Td>
                  <Td>
                    <PreparedMenuForm enquiry={enquiry} redirectTo={redirectTo} />
                  </Td>
                  <Td className="min-w-[220px] text-xs">
                    {enquiry.serviceType.toLowerCase().includes("private") ? (
                      <input
                        type="text"
                        name="prepared_other"
                        form={`prepared-menu-${enquiry.id}`}
                        defaultValue={enquiry.preparedOther}
                        placeholder="Others — dish prepared"
                        className="w-full rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-3 py-2 text-xs outline-none"
                      />
                    ) : (
                      <span className="text-surface-muted">—</span>
                    )}
                  </Td>
                  <Td>
                    <EnquiryStatusForm
                      enquiry={enquiry}
                      normalizedStatus={normalizedStatus}
                      redirectTo={redirectTo}
                    />
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-surface-muted">
            No enquiries match the current filters.
          </p>
        ) : null}
      </div>
    </div>
  );
}
