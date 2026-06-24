import { cateringOffers as seedCateringOffers, products as seedProducts, type Product } from "@/lib/catalog";
import { recordAnalyticsEvent } from "@/lib/analytics";
import { deliveryLabel, type DeliveryRule } from "@/lib/delivery";
import { getPool, hasDatabaseUrl, query } from "@/lib/db";
import { buildPayNowReference } from "@/lib/paynow";
import { traceAndNotify, listAuditEvents } from "@/lib/trace";

type ProductRow = {
  slug: string;
  name: string;
  price: string | number;
  heat: Product["heat"];
  badge: string;
  description: string;
  notes: string[] | string;
  ingredients: string[] | string;
  palette: string;
  image_url?: string;
  featured: boolean;
  collection: string;
  stock_quantity?: number;
  active?: boolean;
  sort_order?: number;
};

const legacyProductSlugs = ["sambal-chilli", "belachan-chilli", "hae-bee-hiam", "thai-chilli", "thai-spicy-chilli-big"];
let catalogSyncPromise: Promise<void> | null = null;
let customerReviewsTablePromise: Promise<void> | null = null;
const adminRecordStartDate = "2026-06-01T00:00:00+08:00";

type CateringOfferRow = {
  title: string;
  description: string;
  cta: string;
  category: string;
  active?: boolean;
  sort_order?: number;
};

type DeliveryRuleRow = {
  slug: string;
  method: "delivery" | "self-collection";
  title: string;
  description: string;
  fee: string | number;
  min_order: string | number;
  active?: boolean;
  sort_order?: number;
  notes: string;
};

type AdminOrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_method: string;
  notes: string;
  status: string;
  payment_mode: string;
  payment_reference: string;
  payment_status: string;
  payment_reconciled_at: string | null;
  delivery_rule_slug: string;
  delivery_rule_title: string;
  delivery_fee: string | number;
  created_at: string;
  updated_at: string;
  items: Array<{
    product_slug: string;
    product_name: string | null;
    quantity: number;
    unit_price: string | number;
  }> | string;
};

type AdminEnquiryRow = {
  id: string;
  enquiry_number: string;
  customer_name: string;
  customer_email: string;
  event_date: string;
  guest_count: number;
  service_type: string;
  message: string;
  prepared_menu_items: string[] | string | null;
  prepared_other: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

type AdminSubscriberRow = {
  id: string;
  email: string;
  name: string;
  source: string;
  created_at: string;
};

type CustomerReviewRow = {
  id: string;
  customer_name: string;
  customer_email: string;
  rating: number;
  comment: string;
  status: string;
  source: string;
  created_at: string;
  updated_at: string;
};

type ConfirmationOutboxRow = {
  id: string;
  recipient_name: string;
  recipient_email: string;
  source_kind: string;
  source_id: string;
  template: string;
  subject: string;
  preview: string;
  status: string;
  payload: Record<string, unknown> | string;
  created_at: string;
  updated_at: string;
};

export type OrderItemInput = {
  productSlug: string;
  quantity: number;
};

export type OrderIntentInput = {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  notes: string;
  deliveryMethod: string;
  checkoutMode?: string;
  initialStatus?: string;
  productSlug?: string;
  quantity?: number;
  items?: OrderItemInput[];
};

export type CateringEnquiryInput = {
  customerName: string;
  customerEmail: string;
  eventDate: string;
  guestCount: number;
  serviceType: string;
  message: string;
};

export type NewsletterSubscriptionInput = {
  email: string;
  name?: string;
  source?: string;
};

export type CustomerReviewInput = {
  customerName: string;
  customerEmail?: string;
  rating: number;
  comment: string;
};

export type CustomerReviewRecord = {
  id: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  status: string;
  source: string;
  createdAt: string;
  updatedAt: string;
};

export const featuredReview: CustomerReviewRecord = {
  id: "featured-home-cooked-dishes",
  customerName: "Featured customer",
  customerEmail: "",
  rating: 5,
  comment:
    "Choo Choo Chilli serves up hearty and comforting home-cooked style food that is packed with flavour, freshness and most importantly, heart. The Boneless Chicken Wing Prawn Paste was a standout dish; crispy on the outside, juicy on the inside, and packed with the fragrant umami goodness of prawn paste. The Ngoh Hiang was equally impressive, with its flavourful filling and perfectly crisp golden skin, delivering a satisfying bite every time. All the dishes were delicious and thoughtfully and skillfully prepared, bringing together the warmth and comfort of a truly memorable home-cooked meal.",
  status: "approved",
  source: "featured_static",
  createdAt: "2026-06-01T00:00:00+08:00",
  updatedAt: "2026-06-01T00:00:00+08:00",
};

export type StorefrontSnapshot = {
  databaseConnected: boolean;
  productCount: number;
  orderCount: number;
  enquiryCount: number;
  subscriberCount: number;
  confirmationCount: number;
  analyticsCount: number;
  auditCount: number;
  latestOrder?: {
    customerName: string;
    status: string;
    createdAt: string;
  };
  latestEnquiry?: {
    customerName: string;
    serviceType: string;
    createdAt: string;
  };
  latestSubscriber?: {
    email: string;
    name: string;
    createdAt: string;
  };
  latestConfirmation?: {
    recipientEmail: string;
    template: string;
    status: string;
    createdAt: string;
  };
  latestAnalytics?: {
    eventName: string;
    path: string;
    source: string;
    createdAt: string;
  };
  latestAudit?: {
    eventType: string;
    source: string;
    summary: string;
    createdAt: string;
  };
};

export type AdminOrderRecord = {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryMethod: string;
  notes: string;
  status: string;
  paymentMode: string;
  paymentReference: string;
  paymentStatus: string;
  paymentReconciledAt: string | null;
  deliveryRuleSlug: string;
  deliveryRuleTitle: string;
  deliveryFee: number;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    productSlug: string;
    productName: string | null;
    quantity: number;
    unitPrice: number;
  }>;
};

export type AdminEnquiryRecord = {
  id: string;
  enquiryNumber: string;
  customerName: string;
  customerEmail: string;
  eventDate: string;
  guestCount: number;
  serviceType: string;
  message: string;
  preparedMenuItems: string[];
  preparedOther: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminSubscriberRecord = {
  id: string;
  email: string;
  name: string;
  source: string;
  createdAt: string;
};

export type AdminCustomerReviewRecord = CustomerReviewRecord;

export type AdminConfirmationRecord = {
  id: string;
  recipientName: string;
  recipientEmail: string;
  sourceKind: string;
  sourceId: string;
  template: string;
  subject: string;
  preview: string;
  status: string;
  payload: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type AdminProductRecord = {
  slug: string;
  name: string;
  price: number;
  collection: string;
  badge: string;
  stockQuantity: number;
  available: boolean;
  featured: boolean;
  active: boolean;
  updatedAt: string;
};

export type AdminDeliveryRuleRecord = {
  slug: string;
  method: "delivery" | "self-collection";
  title: string;
  description: string;
  fee: number;
  minOrder: number;
  active: boolean;
  sortOrder: number;
  notes: string;
  updatedAt?: string;
};

function toArray(value: string[] | string) {
  if (Array.isArray(value)) {
    return value;
  }

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function readRowsOrNull<T extends { [key: string]: unknown }>(text: string, params: unknown[] = []) {
  try {
    return await query<T>(text, params);
  } catch {
    return null;
  }
}

async function syncChilliJarCatalog() {
  if (!hasDatabaseUrl()) return;

  if (!catalogSyncPromise) {
    catalogSyncPromise = (async () => {
      for (const [index, product] of seedProducts.entries()) {
        await query(
          `insert into products (
             slug, name, price, heat, badge, description,
             notes, ingredients, palette, image_url,
             featured, collection, stock_quantity, active, sort_order
           )
           values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10, $11, $12, $13, true, $14)
           on conflict (slug) do update
             set name = excluded.name,
                 heat = excluded.heat,
                 badge = excluded.badge,
                 description = excluded.description,
                 notes = excluded.notes,
                 ingredients = excluded.ingredients,
                 palette = excluded.palette,
                 image_url = excluded.image_url,
                 featured = excluded.featured,
                 collection = excluded.collection,
                 sort_order = excluded.sort_order,
                 updated_at = now()`,
          [
            product.slug,
            product.name,
            product.price,
            product.heat,
            product.badge,
            product.description,
            JSON.stringify(product.notes),
            JSON.stringify(product.ingredients),
            product.palette,
            product.image ?? "",
            product.featured,
            product.collection,
            product.stockQuantity,
            (index + 1) * 10,
          ],
        );
      }

      await query(
        `update products
         set active = false,
             updated_at = now()
         where slug = any($1::text[])`,
        [legacyProductSlugs],
      );
    })().catch((error) => {
      catalogSyncPromise = null;
      throw error;
    });
  }

  await catalogSyncPromise;
}

async function ensureCustomerReviewsTable() {
  if (!hasDatabaseUrl()) return;

  if (!customerReviewsTablePromise) {
    customerReviewsTablePromise = (async () => {
      await query(`create extension if not exists pgcrypto`);
      await query(`
        create table if not exists customer_reviews (
          id uuid primary key default gen_random_uuid(),
          customer_name text not null,
          customer_email text not null default '',
          rating integer not null default 5 check (rating between 1 and 5),
          comment text not null,
          status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
          source text not null default 'reviews_page',
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now()
        )
      `);
      await query(`create index if not exists idx_customer_reviews_status_created_at on customer_reviews(status, created_at desc)`);
    })();
  }

  await customerReviewsTablePromise;
}

async function syncChilliJarCatalogOrContinue() {
  try {
    await syncChilliJarCatalog();
  } catch (error) {
    try {
      await traceAndNotify({
        eventType: "catalog_sync_failed",
        source: "storefront",
        status: "error",
        summary: "Unable to sync chilli jar catalog",
        payload: { message: error instanceof Error ? error.message : "Unknown catalog sync error" },
      });
    } catch {
      // Catalog sync should not block the storefront fallback path.
    }
  }
}

function toProduct(row: ProductRow): Product {
  const stockQuantity = Number(row.stock_quantity ?? 0);
  return {
    slug: row.slug,
    name: row.name,
    price: Number(row.price),
    heat: row.heat,
    badge: row.badge,
    description: row.description,
    notes: toArray(row.notes),
    ingredients: toArray(row.ingredients),
    palette: row.palette,
    image: row.image_url || undefined,
    featured: row.featured,
    collection: row.collection,
    stockQuantity,
    available: Boolean(row.active ?? true) && stockQuantity > 0,
  };
}

function toOrderRecord(row: AdminOrderRow): AdminOrderRecord {
  const items = Array.isArray(row.items)
    ? row.items
    : (() => {
        try {
          const parsed = JSON.parse(row.items);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      })();

  return {
    id: row.id,
    orderNumber: row.order_number ?? "",
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone ?? "",
    deliveryMethod: row.delivery_method,
    notes: row.notes,
    status: row.status,
    paymentMode: row.payment_mode,
    paymentReference: row.payment_reference,
    paymentStatus: row.payment_status,
    paymentReconciledAt: row.payment_reconciled_at,
    deliveryRuleSlug: row.delivery_rule_slug,
    deliveryRuleTitle: row.delivery_rule_title,
    deliveryFee: Number(row.delivery_fee ?? 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: items.map((item) => ({
      productSlug: String(item.product_slug ?? ""),
      productName: item.product_name ?? null,
      quantity: Number(item.quantity ?? 0),
      unitPrice: Number(item.unit_price ?? 0),
    })),
  };
}

function toEnquiryRecord(row: AdminEnquiryRow): AdminEnquiryRecord {
  const preparedMenuItems = Array.isArray(row.prepared_menu_items)
    ? row.prepared_menu_items.map(String)
    : typeof row.prepared_menu_items === "string"
      ? safeJsonArray(row.prepared_menu_items).map(String)
      : [];

  return {
    id: row.id,
    enquiryNumber: row.enquiry_number ?? "",
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    eventDate: row.event_date,
    guestCount: row.guest_count,
    serviceType: row.service_type,
    message: row.message,
    preparedMenuItems,
    preparedOther: row.prepared_other ?? "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function safeJsonArray(value: string): unknown[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function toSubscriberRecord(row: AdminSubscriberRow): AdminSubscriberRecord {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    source: row.source,
    createdAt: row.created_at,
  };
}

function toCustomerReviewRecord(row: CustomerReviewRow): CustomerReviewRecord {
  return {
    id: row.id,
    customerName: row.customer_name,
    customerEmail: row.customer_email ?? "",
    rating: Number(row.rating ?? 5),
    comment: row.comment,
    status: row.status,
    source: row.source,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toDeliveryRule(row: DeliveryRuleRow): DeliveryRule {
  return {
    slug: row.slug,
    method: row.method,
    title: row.title,
    description: row.description,
    fee: Number(row.fee ?? 0),
    minOrder: Number(row.min_order ?? 0),
    active: Boolean(row.active ?? true),
    sortOrder: Number(row.sort_order ?? 0),
    notes: row.notes,
  };
}

function safeJsonParseObject(value: string) {
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function toConfirmationRecord(row: ConfirmationOutboxRow): AdminConfirmationRecord {
  const payload = typeof row.payload === "string" ? safeJsonParseObject(row.payload) : row.payload;
  return {
    id: row.id,
    recipientName: row.recipient_name,
    recipientEmail: row.recipient_email,
    sourceKind: row.source_kind,
    sourceId: row.source_id,
    template: row.template,
    subject: row.subject,
    preview: row.preview,
    status: row.status,
    payload,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function orderConfirmationDraft(input: OrderIntentInput, orderId: string, orderStatus: string, paymentReference: string) {
  const isPaymentPending = orderStatus === "payment_pending";
  return {
    recipientName: input.customerName,
    recipientEmail: input.customerEmail,
    sourceKind: "order",
    sourceId: orderId,
    template: "order_confirmation",
    subject: isPaymentPending
      ? "Your Choo Choo Chilli PayNow checkout is ready"
      : "Your Choo Choo Chilli order request is queued",
    preview: isPaymentPending
      ? `We received your order request for ${input.customerName}. Complete the PayNow checkout using reference ${paymentReference}.`
      : `We received your order request for ${input.customerName}. The kitchen review step is next.`,
    payload: {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      deliveryMethod: input.deliveryMethod,
      checkoutMode: input.checkoutMode ?? "intent-only",
      orderStatus,
      paymentReference,
      items: input.items?.length ? input.items : input.productSlug ? [{ productSlug: input.productSlug, quantity: input.quantity ?? 1 }] : [],
    },
  };
}

function enquiryConfirmationDraft(input: CateringEnquiryInput, enquiryId: string) {
  return {
    recipientName: input.customerName,
    recipientEmail: input.customerEmail,
    sourceKind: "enquiry",
    sourceId: enquiryId,
    template: "enquiry_confirmation",
    subject: "Your Choo Choo Chilli private dining enquiry is queued",
    preview: `We received your private dining enquiry for ${input.eventDate} and will review the details next.`,
    payload: {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      eventDate: input.eventDate,
      guestCount: input.guestCount,
      serviceType: input.serviceType,
    },
  };
}

function newsletterConfirmationDraft(input: NewsletterSubscriptionInput, subscriptionId: string) {
  return {
    recipientName: input.name ?? "",
    recipientEmail: input.email,
    sourceKind: "newsletter",
    sourceId: subscriptionId,
    template: "newsletter_confirmation",
    subject: "You’re on the Choo Choo Chilli updates list",
    preview: `We have queued an updates confirmation for ${input.email}.`,
    payload: {
      email: input.email,
      name: input.name ?? "",
      source: input.source ?? "homepage",
    },
  };
}

async function queueConfirmationRecord(input: {
  recipientName: string;
  recipientEmail: string;
  sourceKind: string;
  sourceId: string;
  template: string;
  subject: string;
  preview: string;
  payload: Record<string, unknown>;
}) {
  if (!hasDatabaseUrl()) {
    return null;
  }

  const rows = await query<{ id: string }>(
    `insert into confirmation_outbox (
       recipient_name,
       recipient_email,
       source_kind,
       source_id,
       template,
       subject,
       preview,
       payload,
       status
     ) values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'queued')
     returning id`,
    [
      input.recipientName,
      input.recipientEmail,
      input.sourceKind,
      input.sourceId,
      input.template,
      input.subject,
      input.preview,
      JSON.stringify(input.payload),
    ],
  );

  return rows?.[0];
}

export async function getProducts(): Promise<Product[]> {
  await syncChilliJarCatalogOrContinue();

  const rows = await readRowsOrNull<ProductRow>(
    `select slug, name, price, heat, badge, description, notes, ingredients, palette, image_url, featured, collection, stock_quantity
     from products
     where active = true
     order by sort_order asc, name asc`,
  );

  if (!rows?.length) {
    return seedProducts;
  }

  return rows.map(toProduct);
}

export async function getFeaturedProducts(limit = 3): Promise<Product[]> {
  await syncChilliJarCatalogOrContinue();

  const rows = await readRowsOrNull<ProductRow>(
    `select slug, name, price, heat, badge, description, notes, ingredients, palette, image_url, featured, collection, stock_quantity
     from products
     where active = true and featured = true
     order by sort_order asc, name asc
     limit $1`,
    [limit],
  );

  if (!rows?.length) {
    return seedProducts.filter((product) => product.featured).slice(0, limit);
  }

  return rows.map(toProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  await syncChilliJarCatalogOrContinue();

  const rows = await readRowsOrNull<ProductRow>(
    `select slug, name, price, heat, badge, description, notes, ingredients, palette, image_url, featured, collection, stock_quantity
     from products
     where active = true and slug = $1
     limit 1`,
    [slug],
  );

  if (!rows?.length) {
    return seedProducts.find((product) => product.slug === slug);
  }

  return toProduct(rows[0]);
}

export async function getCateringOffers() {
  const rows = await readRowsOrNull<CateringOfferRow>(
    `select title, description, cta, category
     from catering_offers
     where active = true
     order by sort_order asc, title asc`,
  );

  if (!rows?.length) {
    return seedCateringOffers;
  }

  return rows;
}

export async function getDeliveryRules() {
  const rows = await readRowsOrNull<DeliveryRuleRow>(
    `select slug, method, title, description, fee, min_order, active, sort_order, notes
     from delivery_rules
     where active = true
     order by sort_order asc, title asc`,
  );

  if (!rows?.length) {
    return [
      {
        slug: "sg-delivery",
        method: "delivery" as const,
        title: "Delivery across Singapore",
        description: "Same-day or next-day delivery depending on the slot and route.",
        fee: 8,
        minOrder: 35,
        active: true,
        sortOrder: 1,
        notes: "",
      },
      {
        slug: "self-collection",
        method: "self-collection" as const,
        title: "Self-collection",
        description: "Collect from the kitchen or agreed pickup point with no delivery fee.",
        fee: 0,
        minOrder: 0,
        active: true,
        sortOrder: 2,
        notes: "",
      },
    ];
  }

  return rows.map(toDeliveryRule);
}

function generateRefCode(prefix: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rand = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `${prefix}-${rand}`;
}

function normalizeOrderItems(items: OrderItemInput[]) {
  const itemMap = new Map<string, number>();
  for (const item of items) {
    const productSlug = item.productSlug.trim();
    const quantity = Number(item.quantity ?? 0);
    if (!productSlug || !Number.isFinite(quantity) || quantity < 1) continue;
    itemMap.set(productSlug, (itemMap.get(productSlug) ?? 0) + Math.floor(quantity));
  }
  return Array.from(itemMap.entries()).map(([productSlug, quantity]) => ({ productSlug, quantity }));
}

export async function createOrderIntent(input: OrderIntentInput) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  const orderNumber = generateRefCode("ORD");

  const rawItems = input.items?.length
    ? input.items
    : input.productSlug
      ? [{ productSlug: input.productSlug, quantity: input.quantity ?? 1 }]
      : [];
  const items = normalizeOrderItems(rawItems);

  if (!items.length) {
    throw new Error("At least one line item is required");
  }

  const pool = getPool();
  if (!pool) {
    throw new Error("DATABASE_URL is not configured");
  }
  const client = await pool.connect();

  try {
    await client.query("begin");

    const inventoryRows = await client.query<{
      slug: string;
      name: string;
      stock_quantity: number;
      active: boolean;
    }>(
      `select slug, name, stock_quantity, active
       from products
       where slug = any($1::text[])
       for update`,
      [items.map((item) => item.productSlug)],
    );

    const inventory = new Map(inventoryRows.rows?.map((row) => [row.slug, row]) ?? []);
    for (const item of items) {
      const product = inventory.get(item.productSlug);
      if (!product || !product.active) {
        throw new Error(`Product ${item.productSlug} is unavailable`);
      }
      const stockQuantity = Number(product.stock_quantity ?? 0);
      if (stockQuantity < item.quantity) {
        throw new Error(`Only ${stockQuantity} ${product.name} left in stock`);
      }
    }

    const deliveryRules = await client.query<{
      slug: string;
      method: "delivery" | "self-collection";
      title: string;
      fee: number;
      min_order: number;
    }>(
      `select slug, method, title, fee, min_order
       from delivery_rules
       where active = true`,
    );

    const deliveryRule =
      deliveryRules.rows.find((rule) => rule.method === input.deliveryMethod) ??
      deliveryRules.rows.find((rule) => rule.method === "delivery") ??
      deliveryRules.rows[0];
    const deliveryFee = Number(deliveryRule?.fee ?? 0);
    const computedSubtotalRows = await client.query<{ subtotal: string }>(
      `select coalesce(sum(p.price * items.quantity), 0)::text as subtotal
       from jsonb_to_recordset($1::jsonb) as items("productSlug" text, quantity integer)
       join products p on p.slug = items."productSlug"`,
      [JSON.stringify(items)],
    );
    const computedSubtotal = Number(computedSubtotalRows.rows?.[0]?.subtotal ?? 0);
    if (computedSubtotal < Number(deliveryRule?.min_order ?? 0)) {
      throw new Error(`Minimum order for ${deliveryRule?.title ?? "selected delivery option"} is SGD ${Number(deliveryRule?.min_order ?? 0).toFixed(2)}`);
    }
    const deliveryRuleSlug = deliveryRule?.slug ?? "";
    const deliveryRuleTitle = deliveryRule?.title ?? deliveryLabel(input.deliveryMethod);
    const paymentMode = input.checkoutMode === "hosted" ? "paynow" : input.checkoutMode === "bank-transfer" ? "bank-transfer" : "intent-only";
    const paymentStatus = paymentMode === "intent-only" ? "not_required" : "pending";

    const orderRows = await client.query<{ id: string }>(
      `with order_row as (
        insert into orders (
          customer_name,
          customer_email,
          customer_phone,
          delivery_method,
          notes,
          status,
          payment_mode,
          payment_reference,
          payment_status,
          delivery_rule_slug,
          delivery_rule_title,
          delivery_fee
        ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        returning id
      ),
      line_item as (
        insert into order_items (
          order_id,
          product_slug,
          quantity,
          unit_price
        )
        select
          order_row.id,
          items."productSlug",
          items.quantity,
          coalesce((select price from products where slug = items."productSlug" limit 1), 0)
        from order_row
        cross join jsonb_to_recordset($13::jsonb) as items("productSlug" text, quantity integer)
        returning order_id
      ),
      stock_update as (
        update products
        set stock_quantity = products.stock_quantity - items.quantity,
            updated_at = now()
        from jsonb_to_recordset($13::jsonb) as items("productSlug" text, quantity integer)
        where products.slug = items."productSlug"
          and products.active = true
          and products.stock_quantity >= items.quantity
        returning products.slug
      )
      select id from order_row`,
      [
        input.customerName,
        input.customerEmail,
        input.customerPhone ?? "",
        input.deliveryMethod,
        input.notes,
        input.initialStatus ?? "new",
        paymentMode,
        "",
        paymentStatus,
        deliveryRuleSlug,
        deliveryRuleTitle,
        deliveryFee,
        JSON.stringify(items),
      ],
    );

    if ((orderRows.rows?.length ?? 0) === 0) {
      throw new Error("Unable to create order intent");
    }

    const orderId = orderRows.rows[0].id;
    const paymentReference = paymentMode === "intent-only" ? "" : buildPayNowReference(orderId);

    await client.query(
      `update orders
       set order_number = $2,
           updated_at = now()
       where id = $1`,
      [orderId, orderNumber],
    );

    if (paymentReference) {
      await client.query(
        `update orders
         set payment_reference = $2,
             updated_at = now()
         where id = $1`,
        [orderId, paymentReference],
      );
    }

    const confirmation = orderConfirmationDraft(input, orderId, input.initialStatus ?? "new", paymentReference);
    await client.query(
      `insert into confirmation_outbox (
         recipient_name,
         recipient_email,
         source_kind,
         source_id,
         template,
         subject,
         preview,
         payload,
         status
       ) values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, 'queued')`,
      [
        confirmation.recipientName,
        confirmation.recipientEmail,
        confirmation.sourceKind,
        confirmation.sourceId,
        confirmation.template,
        confirmation.subject,
        confirmation.preview,
        JSON.stringify(confirmation.payload),
      ],
    );

    await client.query("commit");

    await traceAndNotify({
      eventType: "order_created",
      source: "storefront",
      summary: `${input.customerName} placed an order for ${items.length} item(s) via ${input.checkoutMode ?? "intent-only"} checkout`,
      payload: {
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        deliveryMethod: input.deliveryMethod,
        deliveryRuleSlug,
        deliveryRuleTitle,
        deliveryFee,
        subtotal: computedSubtotal,
        checkoutMode: input.checkoutMode ?? "intent-only",
        items,
      },
    }).catch(() => null);

    await recordAnalyticsEvent({
      eventName: "order_conversion",
      source: "storefront",
      path: "/api/orders",
      payload: {
        customerEmail: input.customerEmail,
        deliveryMethod: input.deliveryMethod,
        checkoutMode: input.checkoutMode ?? "intent-only",
        itemCount: items.length,
      },
    }).catch(() => null);

    return { id: orderId, orderNumber };
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function createCateringEnquiry(input: CateringEnquiryInput) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  const enquiryNumber = generateRefCode("ENQ");

  const rows = await query<{ id: string }>(
    `insert into catering_enquiries (
       customer_name,
       customer_email,
       event_date,
       guest_count,
       service_type,
       message,
       enquiry_number,
       status
     ) values ($1, $2, $3, $4, $5, $6, $7, 'new')
     returning id`,
    [
      input.customerName,
      input.customerEmail,
      input.eventDate,
      input.guestCount,
      input.serviceType,
      input.message,
      enquiryNumber,
    ],
  );

  if (rows?.[0]?.id) {
    await queueConfirmationRecord(enquiryConfirmationDraft(input, rows[0].id)).catch(() => null);
  }

  await traceAndNotify({
    eventType: "enquiry_created",
    source: "storefront",
    summary: `${input.customerName} submitted a private dining enquiry`,
    payload: {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      eventDate: input.eventDate,
      guestCount: input.guestCount,
      serviceType: input.serviceType,
    },
  }).catch(() => null);

  await recordAnalyticsEvent({
    eventName: "enquiry_conversion",
    source: "storefront",
    path: "/api/enquiries",
    payload: {
      customerEmail: input.customerEmail,
      serviceType: input.serviceType,
      guestCount: input.guestCount,
    },
  }).catch(() => null);

  const enquiryId = rows?.[0]?.id;
  return enquiryId ? { id: enquiryId, enquiryNumber } : undefined;
}

export async function createNewsletterSubscription(input: NewsletterSubscriptionInput) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  const rows = await query<{ id: string }>(
    `insert into newsletter_subscribers (email, name, source)
     values ($1, $2, $3)
     on conflict (email) do update
     set name = excluded.name,
         source = excluded.source,
         created_at = now()
     returning id`,
    [input.email, input.name ?? "", input.source ?? "homepage"],
  );

  if (rows?.[0]?.id) {
    await queueConfirmationRecord(newsletterConfirmationDraft(input, rows[0].id)).catch(() => null);
  }

  await traceAndNotify({
    eventType: "newsletter_subscribed",
    source: "homepage",
    summary: `${input.email} subscribed to updates`,
    payload: {
      email: input.email,
      name: input.name ?? "",
      source: input.source ?? "homepage",
    },
  }).catch(() => null);

  await recordAnalyticsEvent({
    eventName: "newsletter_conversion",
    source: "homepage",
    path: "/api/newsletter/subscribe",
    payload: {
      email: input.email,
      name: input.name ?? "",
      source: input.source ?? "homepage",
    },
  }).catch(() => null);

  return rows?.[0];
}

export async function createCustomerReview(input: CustomerReviewInput) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await ensureCustomerReviewsTable();

  const rating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5)));
  const rows = await query<{ id: string }>(
    `insert into customer_reviews (customer_name, customer_email, rating, comment, status, source)
     values ($1, $2, $3, $4, 'pending', 'reviews_page')
     returning id`,
    [input.customerName, input.customerEmail ?? "", rating, input.comment],
  );

  await traceAndNotify({
    eventType: "customer_review_submitted",
    source: "reviews_page",
    summary: `${input.customerName} submitted a customer review for approval`,
    payload: {
      customerName: input.customerName,
      customerEmail: input.customerEmail ?? "",
      rating,
    },
  }).catch(() => null);

  await recordAnalyticsEvent({
    eventName: "customer_review_submitted",
    source: "storefront",
    path: "/reviews",
    payload: {
      rating,
    },
  }).catch(() => null);

  return rows?.[0];
}

export async function listApprovedCustomerReviews(limit = 20): Promise<CustomerReviewRecord[]> {
  if (!hasDatabaseUrl()) return [featuredReview];

  await ensureCustomerReviewsTable().catch(() => null);

  const rows = await readRowsOrNull<CustomerReviewRow>(
    `select id, customer_name, customer_email, rating, comment, status, source, created_at, updated_at
     from customer_reviews
     where status = 'approved'
     order by created_at desc
     limit $1`,
    [limit],
  );

  const approved = (rows ?? []).map(toCustomerReviewRecord);
  return [featuredReview, ...approved.filter((review) => review.id !== featuredReview.id)];
}

export async function listAdminCustomerReviews(limit = 50): Promise<AdminCustomerReviewRecord[]> {
  await ensureCustomerReviewsTable();

  const rows = await query<CustomerReviewRow>(
    `select id, customer_name, customer_email, rating, comment, status, source, created_at, updated_at
     from customer_reviews
     order by created_at desc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map(toCustomerReviewRecord);
}

export async function updateCustomerReviewStatus(reviewId: string, status: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await ensureCustomerReviewsTable();

  await query(
    `update customer_reviews
     set status = $2, updated_at = now()
     where id = $1`,
    [reviewId, status],
  );
}

export async function deleteCustomerReview(reviewId: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await ensureCustomerReviewsTable();

  await query(`delete from customer_reviews where id = $1`, [reviewId]);
}

export async function getStorefrontSnapshot(): Promise<StorefrontSnapshot> {
  const databaseConnected = hasDatabaseUrl();
  if (!databaseConnected) {
    return {
      databaseConnected: false,
      productCount: seedProducts.length,
      orderCount: 0,
      enquiryCount: 0,
      subscriberCount: 0,
      confirmationCount: 0,
      analyticsCount: 0,
      auditCount: 0,
    };
  }

  try {
    const [
      productCountRows,
      orderCountRows,
      enquiryCountRows,
      subscriberCountRows,
      confirmationCountRows,
      analyticsCountRows,
      auditCountRows,
      latestOrderRows,
      latestEnquiryRows,
      latestSubscriberRows,
      latestConfirmationRows,
      latestAnalyticsRows,
      latestAuditRows,
    ] = await Promise.all([
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from products where active = true`),
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from orders where created_at >= $1`, [adminRecordStartDate]),
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from catering_enquiries where created_at >= $1`, [adminRecordStartDate]),
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from newsletter_subscribers`),
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from confirmation_outbox`),
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from analytics_events`),
      readRowsOrNull<{ count: string }>(`select count(*)::text as count from audit_events`),
      readRowsOrNull<{ customer_name: string; status: string; created_at: string }>(`
        select customer_name, status, created_at
        from orders
        where created_at >= $1
        order by created_at desc
        limit 1
      `, [adminRecordStartDate]),
      readRowsOrNull<{ customer_name: string; service_type: string; created_at: string }>(`
        select customer_name, service_type, created_at
        from catering_enquiries
        where created_at >= $1
        order by created_at desc
        limit 1
      `, [adminRecordStartDate]),
      readRowsOrNull<{ email: string; name: string; created_at: string }>(`
        select email, name, created_at
        from newsletter_subscribers
        order by created_at desc
        limit 1
      `),
      readRowsOrNull<{ recipient_email: string; template: string; status: string; created_at: string }>(`
        select recipient_email, template, status, created_at
        from confirmation_outbox
        order by created_at desc
        limit 1
      `),
      readRowsOrNull<{ event_name: string; path: string; source: string; created_at: string }>(`
        select event_name, path, source, created_at
        from analytics_events
        order by created_at desc
        limit 1
      `),
      listAuditEvents(1).catch(() => []),
    ]);

    return {
      databaseConnected,
      productCount: Number(productCountRows?.[0]?.count ?? seedProducts.length),
      orderCount: Number(orderCountRows?.[0]?.count ?? 0),
      enquiryCount: Number(enquiryCountRows?.[0]?.count ?? 0),
      subscriberCount: Number(subscriberCountRows?.[0]?.count ?? 0),
      confirmationCount: Number(confirmationCountRows?.[0]?.count ?? 0),
      analyticsCount: Number(analyticsCountRows?.[0]?.count ?? 0),
      auditCount: Number(auditCountRows?.[0]?.count ?? 0),
      latestOrder: latestOrderRows?.[0]
        ? {
            customerName: latestOrderRows[0].customer_name,
            status: latestOrderRows[0].status,
            createdAt: latestOrderRows[0].created_at,
          }
        : undefined,
      latestEnquiry: latestEnquiryRows?.[0]
        ? {
            customerName: latestEnquiryRows[0].customer_name,
            serviceType: latestEnquiryRows[0].service_type,
            createdAt: latestEnquiryRows[0].created_at,
          }
        : undefined,
      latestSubscriber: latestSubscriberRows?.[0]
        ? {
            email: latestSubscriberRows[0].email,
            name: latestSubscriberRows[0].name,
            createdAt: latestSubscriberRows[0].created_at,
          }
        : undefined,
      latestConfirmation: latestConfirmationRows?.[0]
        ? {
            recipientEmail: latestConfirmationRows[0].recipient_email,
            template: latestConfirmationRows[0].template,
            status: latestConfirmationRows[0].status,
            createdAt: latestConfirmationRows[0].created_at,
          }
        : undefined,
      latestAnalytics: latestAnalyticsRows?.[0]
        ? {
            eventName: latestAnalyticsRows[0].event_name,
            path: latestAnalyticsRows[0].path,
            source: latestAnalyticsRows[0].source,
            createdAt: latestAnalyticsRows[0].created_at,
          }
        : undefined,
      latestAudit: latestAuditRows?.[0]
        ? {
            eventType: latestAuditRows[0].eventType,
            source: latestAuditRows[0].source,
            summary: latestAuditRows[0].summary,
            createdAt: latestAuditRows[0].createdAt,
          }
        : undefined,
    };
  } catch {
    return {
      databaseConnected: false,
      productCount: seedProducts.length,
      orderCount: 0,
      enquiryCount: 0,
      subscriberCount: 0,
      confirmationCount: 0,
      analyticsCount: 0,
      auditCount: 0,
    };
  }
}

export async function listAdminOrders(limit = 20): Promise<AdminOrderRecord[]> {
  const rows = await query<AdminOrderRow>(
    `select
       o.id,
       coalesce(o.order_number, '') as order_number,
       o.customer_name,
       o.customer_email,
       o.customer_phone,
       o.delivery_method,
       o.notes,
       o.status,
       o.payment_mode,
       o.payment_reference,
       o.payment_status,
       o.payment_reconciled_at,
       coalesce(o.delivery_rule_slug, '') as delivery_rule_slug,
       coalesce(o.delivery_rule_title, '') as delivery_rule_title,
       coalesce(o.delivery_fee, 0) as delivery_fee,
       o.created_at,
       o.updated_at,
       coalesce(
         json_agg(
           json_build_object(
             'product_slug', oi.product_slug,
             'product_name', p.name,
             'quantity', oi.quantity,
             'unit_price', oi.unit_price
           )
           order by oi.created_at asc
         ) filter (where oi.id is not null),
         '[]'::json
       ) as items
     from orders o
     left join order_items oi on oi.order_id = o.id
     left join products p on p.slug = oi.product_slug
     where o.created_at >= $2
     group by o.id
     order by o.created_at desc
     limit $1`,
    [limit, adminRecordStartDate],
  );

  return (rows ?? []).map(toOrderRecord);
}

export async function listAdminEnquiries(limit = 20): Promise<AdminEnquiryRecord[]> {
  const rows = await query<AdminEnquiryRow>(
    `select id, coalesce(enquiry_number, '') as enquiry_number, customer_name, customer_email, event_date, guest_count, service_type, message, prepared_menu_items, prepared_other, status, created_at, updated_at
     from catering_enquiries
     where created_at >= $2
     order by created_at desc
     limit $1`,
    [limit, adminRecordStartDate],
  );

  return (rows ?? []).map(toEnquiryRecord);
}

export async function listAdminSubscribers(limit = 20): Promise<AdminSubscriberRecord[]> {
  const rows = await query<AdminSubscriberRow>(
    `select id, email, name, source, created_at
     from newsletter_subscribers
     order by created_at desc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map(toSubscriberRecord);
}

export async function listAdminConfirmations(limit = 20): Promise<AdminConfirmationRecord[]> {
  const rows = await query<ConfirmationOutboxRow>(
    `select id, recipient_name, recipient_email, source_kind, source_id, template, subject, preview, status, payload, created_at, updated_at
     from confirmation_outbox
     order by created_at desc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map(toConfirmationRecord);
}

export async function updateOrderStatus(orderId: string, status: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  const paymentStatus = status === "paid" ? "paid" : status === "payment_failed" ? "failed" : status === "payment_pending" ? "pending" : null;

  await query(
    `update orders
     set status = $2,
         payment_status = coalesce($3, payment_status),
         payment_reconciled_at = case when $2 = 'paid' then coalesce(payment_reconciled_at, now()) else payment_reconciled_at end,
         updated_at = now()
     where id = $1`,
    [orderId, status, paymentStatus],
  );
}

export async function updateOrderItems(orderId: string, nextItems: OrderItemInput[]) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  const items = normalizeOrderItems(nextItems);
  if (!items.length) {
    throw new Error("At least one line item is required");
  }

  const pool = getPool();
  if (!pool) {
    throw new Error("DATABASE_URL is not configured");
  }

  const client = await pool.connect();
  try {
    await client.query("begin");

    const orderRows = await client.query<{ id: string }>(
      `select id from orders where id = $1 for update`,
      [orderId],
    );
    if (!orderRows.rows.length) {
      throw new Error("Order not found");
    }

    const existingRows = await client.query<{ product_slug: string; quantity: number }>(
      `select product_slug, quantity
       from order_items
       where order_id = $1
       for update`,
      [orderId],
    );

    const productSlugs = Array.from(
      new Set([
        ...existingRows.rows.map((item) => item.product_slug),
        ...items.map((item) => item.productSlug),
      ]),
    );

    const productRows = await client.query<{
      slug: string;
      name: string;
      price: string | number;
      stock_quantity: number;
      active: boolean;
    }>(
      `select slug, name, price, stock_quantity, active
       from products
       where slug = any($1::text[])
       for update`,
      [productSlugs],
    );
    const productsBySlug = new Map(productRows.rows.map((product) => [product.slug, product]));

    for (const item of existingRows.rows) {
      await client.query(
        `update products
         set stock_quantity = stock_quantity + $2,
             updated_at = now()
         where slug = $1`,
        [item.product_slug, item.quantity],
      );
      const product = productsBySlug.get(item.product_slug);
      if (product) {
        product.stock_quantity = Number(product.stock_quantity ?? 0) + Number(item.quantity ?? 0);
      }
    }

    for (const item of items) {
      const product = productsBySlug.get(item.productSlug);
      if (!product || !product.active) {
        throw new Error(`Product ${item.productSlug} is unavailable`);
      }
      const stockQuantity = Number(product.stock_quantity ?? 0);
      if (stockQuantity < item.quantity) {
        throw new Error(`Only ${stockQuantity} ${product.name} left in stock`);
      }
    }

    await client.query(`delete from order_items where order_id = $1`, [orderId]);

    await client.query(
      `insert into order_items (order_id, product_slug, quantity, unit_price)
       select $1, items."productSlug", items.quantity, products.price
       from jsonb_to_recordset($2::jsonb) as items("productSlug" text, quantity integer)
       join products on products.slug = items."productSlug"`,
      [orderId, JSON.stringify(items)],
    );

    for (const item of items) {
      await client.query(
        `update products
         set stock_quantity = stock_quantity - $2,
             updated_at = now()
         where slug = $1`,
        [item.productSlug, item.quantity],
      );
    }

    await client.query(
      `update orders
       set updated_at = now()
       where id = $1`,
      [orderId],
    );

    await client.query("commit");
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteOrder(orderId: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await query(`delete from confirmation_outbox where source_kind = 'order' and source_id = $1`, [orderId]);
  await query(`delete from orders where id = $1`, [orderId]);
}

export async function updateEnquiryStatus(enquiryId: string, status: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await query(
    `update catering_enquiries
     set status = $2, updated_at = now()
     where id = $1`,
    [enquiryId, status],
  );
}

export async function updateEnquiryPreparedMenu(enquiryId: string, preparedMenuItems: string[], preparedOther: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await query(
    `update catering_enquiries
     set prepared_menu_items = $2::jsonb,
         prepared_other = $3,
         updated_at = now()
     where id = $1`,
    [enquiryId, JSON.stringify(preparedMenuItems), preparedOther],
  );
}

export async function deleteEnquiry(enquiryId: string) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await query(`delete from confirmation_outbox where source_kind = 'enquiry' and source_id = $1`, [enquiryId]);
  await query(`delete from catering_enquiries where id = $1`, [enquiryId]);
}

export async function listAdminProducts(limit = 20): Promise<AdminProductRecord[]> {
  await syncChilliJarCatalogOrContinue();

  const rows = await query<
    ProductRow & {
      updated_at: string;
    }
  >(
    `select slug, name, price, badge, collection, featured, active, stock_quantity, updated_at
     from products
     where slug not in ('sambal-chilli', 'belachan-chilli', 'hae-bee-hiam', 'thai-chilli', 'thai-spicy-chilli-big')
     order by sort_order asc, name asc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map((row) => {
    const stockQuantity = Number(row.stock_quantity ?? 0);
    return {
      slug: row.slug,
      name: row.name,
      price: Number(row.price),
      collection: row.collection,
      badge: row.badge,
      stockQuantity,
      available: Boolean(row.active ?? true) && stockQuantity > 0,
      featured: Boolean(row.featured),
      active: Boolean(row.active ?? true),
      updatedAt: row.updated_at,
    };
  });
}

export async function listAdminDeliveryRules(limit = 20): Promise<AdminDeliveryRuleRecord[]> {
  const rows = await query<DeliveryRuleRow & { updated_at: string }>(
    `select slug, method, title, description, fee, min_order, active, sort_order, notes, updated_at
     from delivery_rules
     order by sort_order asc, title asc
     limit $1`,
    [limit],
  );

  return (rows ?? []).map((row) => ({
    slug: row.slug,
    method: row.method,
    title: row.title,
    description: row.description,
    fee: Number(row.fee ?? 0),
    minOrder: Number(row.min_order ?? 0),
    active: Boolean(row.active ?? true),
    sortOrder: Number(row.sort_order ?? 0),
    notes: row.notes,
    updatedAt: row.updated_at,
  }));
}

export async function updateDeliveryRule(slug: string, fee: number, minOrder?: number, active?: boolean) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await query(
    `update delivery_rules
     set fee = $2,
         min_order = coalesce($3, min_order),
         active = coalesce($4, active),
         updated_at = now()
     where slug = $1`,
    [slug, fee, typeof minOrder === "number" ? minOrder : null, typeof active === "boolean" ? active : null],
  );
}

export async function updateProductInventory(productSlug: string, stockQuantity: number, active?: boolean, price?: number) {
  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured");
  }

  await query(
    `update products
     set stock_quantity = $2,
         active = coalesce($3, active),
         price = coalesce($4, price),
         updated_at = now()
     where slug = $1`,
    [productSlug, stockQuantity, typeof active === "boolean" ? active : null, typeof price === "number" && Number.isFinite(price) && price >= 0 ? price : null],
  );
}

export async function getSiteSettings(): Promise<Record<string, string>> {
  try {
    const rows = await query<{ key: string; value: string }>(
      "SELECT key, value FROM site_settings ORDER BY key"
    );
    if (!rows) return {};
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  } catch {
    return {};
  }
}

export async function listChangeRequests(limit = 20) {
  const rows = await query<{
    id: string;
    title: string;
    description: string;
    submitted_by: string;
    status: string;
    telegram_sent: boolean;
    created_at: string;
  }>(
    "SELECT id, title, description, submitted_by, status, telegram_sent, created_at FROM change_requests ORDER BY created_at DESC LIMIT $1",
    [limit]
  );
  return rows ?? [];
}
