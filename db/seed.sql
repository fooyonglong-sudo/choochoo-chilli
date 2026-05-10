insert into products (slug, name, price, heat, badge, description, notes, ingredients, palette, image_url, featured, collection, stock_quantity, sort_order)
values
  ('sambal-chilli', 'Sambal Chilli', 14.50, 'Hot', 'Bestseller', 'Slow-cooked sambal with bird''s eye chillies and aromatics for a bright, fiery finish.', '["Heritage heat","Small batch","Mainstream favorite"]'::jsonb, '["Bird''s eye chilli","Shallots","Garlic","Shrimp paste","Palm sugar"]'::jsonb, 'from-[#fff0eb] via-[#ffd2c3] to-[#f29b84]', '', true, 'Signature jars', 24, 1),
  ('belachan-chilli', 'Belachan Chilli', 15.90, 'Medium', 'Classic', 'Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth.', '["Umami rich","Traditional","Kitchen staple"]'::jsonb, '["Belachan","Dried chilli","Garlic","Onion","Sugar"]'::jsonb, 'from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]', '/menu/chilli-jars.jpeg', true, 'Signature jars', 18, 2),
  ('hae-bee-hiam', 'Hae Bee Hiam', 18.00, 'Mild', 'Artisan Choice', 'Crispy dried shrimp relish with sweet spice and a fragrant, crunchy finish.', '["Snackable","Shelf friendly","Giftable"]'::jsonb, '["Dried shrimp","Chilli flakes","Garlic","Sugar","Oil"]'::jsonb, 'from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]', '/menu/hae-bee-hiam.jpeg', true, 'Signature jars', 12, 3),
  ('thai-chilli', 'Thai Chilli', 14.50, 'Hot', 'Coming Soon', 'Authentic Thai-style chilli with a bold, fragrant heat. Coming soon — register your interest.', '["Thai inspired","Aromatic","Coming soon"]'::jsonb, '["Thai chilli","Lemongrass","Galangal","Garlic","Shallots"]'::jsonb, 'from-[#fff7eb] via-[#ffe4a3] to-[#f5c842]', '', false, 'Signature jars', 0, 4)
on conflict (slug) do nothing;

insert into catering_offers (title, description, cta, category, sort_order)
values
  ('Bento Sets Delivery', 'Single-serve meals with clear quantities, delivery date, and dietary notes.', 'Choose Bento', 'Bento', 1),
  ('Family Catering', 'Choose dishes from the PDF for family meals and smaller group orders.', 'Select Menu', 'Catering', 2),
  ('Event Catering', 'Bigger tables, special requests, delivery planning, and easy follow-up.', 'Enquire Now', 'Catering', 3)
on conflict (title) do nothing;

insert into delivery_rules (slug, method, title, description, fee, min_order, active, sort_order, notes)
values
  ('sg-delivery', 'delivery', 'Delivery across Singapore', 'Same-day or next-day delivery, depending on the slot and route.', 8.00, 35.00, true, 1, 'Default launch rule for the homepage checkout.'),
  ('self-collection', 'self-collection', 'Self-collection', 'Collect from the kitchen or agreed pickup point with no delivery fee.', 0.00, 0.00, true, 2, 'Use for customers who prefer to pick up in person.')
on conflict (slug) do nothing;

insert into analytics_events (event_name, source, path, referrer, session_id, payload)
values
  ('page_view', 'seed', '/', '', 'seed-home', '{"title":"Seed homepage view"}'::jsonb)
on conflict do nothing;
