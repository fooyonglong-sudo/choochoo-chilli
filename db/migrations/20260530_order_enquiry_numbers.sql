-- Add human-readable reference numbers to orders and enquiries
alter table orders
  add column if not exists order_number text not null default '';

alter table catering_enquiries
  add column if not exists enquiry_number text not null default '';

create index if not exists idx_orders_order_number on orders(order_number);
create index if not exists idx_enquiries_enquiry_number on catering_enquiries(enquiry_number);
