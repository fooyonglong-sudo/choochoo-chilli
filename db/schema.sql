create extension if not exists pgcrypto;

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  price numeric(10,2) not null,
  heat text not null check (heat in ('Mild', 'Medium', 'Hot', 'Inferno')),
  badge text not null,
  description text not null,
  notes jsonb not null default '[]'::jsonb,
  ingredients jsonb not null default '[]'::jsonb,
  palette text not null,
  image_url text not null default '',
  featured boolean not null default false,
  collection text not null default 'Signature jars',
  stock_quantity integer not null default 0,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists catering_offers (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  description text not null,
  cta text not null,
  category text not null default 'Bento',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists delivery_rules (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  method text not null check (method in ('delivery', 'self-collection')),
  title text not null,
  description text not null,
  fee numeric(10,2) not null default 0,
  min_order numeric(10,2) not null default 0,
  active boolean not null default true,
  sort_order integer not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null default '',
  delivery_method text not null,
  notes text not null default '',
  status text not null default 'new',
  payment_mode text not null default 'intent-only',
  payment_reference text not null default '',
  payment_status text not null default 'not_required',
  payment_reconciled_at timestamptz,
  delivery_rule_slug text not null default '',
  delivery_rule_title text not null default '',
  delivery_fee numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_slug text not null references products(slug) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  created_at timestamptz not null default now()
);

create table if not exists catering_enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  event_date date not null,
  guest_count integer not null check (guest_count > 0),
  service_type text not null,
  message text not null default '',
  prepared_menu_items jsonb not null default '[]'::jsonb,
  prepared_other text not null default '',
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null default '',
  source text not null default 'homepage',
  created_at timestamptz not null default now()
);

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
);

create table if not exists audit_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  source text not null,
  status text not null default 'ok',
  summary text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  source text not null default 'web',
  path text not null default '',
  referrer text not null default '',
  session_id text not null default '',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists confirmation_outbox (
  id uuid primary key default gen_random_uuid(),
  recipient_name text not null default '',
  recipient_email text not null,
  source_kind text not null,
  source_id text not null,
  template text not null,
  subject text not null,
  preview text not null,
  status text not null default 'queued',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_featured on products(featured, sort_order);
create index if not exists idx_orders_status on orders(status, created_at desc);
create index if not exists idx_catering_enquiries_status on catering_enquiries(status, created_at desc);
create index if not exists idx_customer_reviews_status_created_at on customer_reviews(status, created_at desc);
create index if not exists idx_delivery_rules_method on delivery_rules(method, active, sort_order);
create index if not exists idx_audit_events_created_at on audit_events(created_at desc);
create index if not exists idx_analytics_events_created_at on analytics_events(created_at desc);
create index if not exists idx_confirmation_outbox_status on confirmation_outbox(status, created_at desc);
