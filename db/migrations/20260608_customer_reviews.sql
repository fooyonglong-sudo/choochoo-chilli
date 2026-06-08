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

create index if not exists idx_customer_reviews_status_created_at on customer_reviews(status, created_at desc);
