-- Track the dishes prepared for bento and private dining enquiries.

alter table catering_enquiries
  add column if not exists prepared_menu_items jsonb not null default '[]'::jsonb,
  add column if not exists prepared_other text not null default '';
