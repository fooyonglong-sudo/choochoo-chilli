-- Menu update: bento sets and chilli jar products
-- Run date: 2026-05-11
-- Idempotent: uses ON CONFLICT DO UPDATE

-- ============================================================
-- Bento sets (catering_offers, category = 'Bento')
-- The title column is unique so conflicts are resolved safely.
-- ============================================================

INSERT INTO catering_offers (title, description, cta, category, active, sort_order)
VALUES
  (
    'Set A — $13.50',
    'Curry Chicken (spicy), Seafood Tofu, Stir-Fried Cabbage with Glass Noodles, Hei Zhou.',
    'Enquire Now',
    'Bento',
    true,
    10
  ),
  (
    'Set B — $10.00',
    'Choice of: Sesame Chicken with Rice & Old Cucumber Corn Soup, OR Basil Pork with Rice (spicy) & Old Cucumber Corn Soup.',
    'Enquire Now',
    'Bento',
    true,
    20
  ),
  (
    'Set C — $7.50',
    'Sesame Chicken, Mixed Vegetables, Onion Egg.',
    'Enquire Now',
    'Bento',
    true,
    30
  ),
  (
    'Set D — $15.00',
    'Roasted Pork, Salmon Fish with Garlic, Smoked Duck Salad, Garlic Rice.',
    'Enquire Now',
    'Bento',
    true,
    40
  ),
  (
    'Set E — $15.00',
    'Rice Wine Chicken with Mushroom and Fungus, Steam Fish with Onion and Tomato, Smoked Duck Salad, Lotus Root Soup, Rice.',
    'Enquire Now',
    'Bento',
    true,
    50
  )
ON CONFLICT (title) DO UPDATE
  SET
    description  = EXCLUDED.description,
    cta          = EXCLUDED.cta,
    category     = EXCLUDED.category,
    active       = EXCLUDED.active,
    sort_order   = EXCLUDED.sort_order,
    updated_at   = now();

-- ============================================================
-- Chilli jar products (products table)
-- The slug column is unique so conflicts are resolved safely.
-- ============================================================

INSERT INTO products (
  slug, name, price, heat, badge, description,
  notes, ingredients, palette, image_url,
  featured, collection, stock_quantity, active, sort_order
)
VALUES
  (
    'belacan-chilli-small',
    'Belacan Chilli Small',
    4.00,
    'Medium',
    'Classic',
    'Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth. Small jar.',
    '["Umami rich","Traditional","Kitchen staple"]',
    '["Belacan","Dried chilli","Garlic","Onion","Sugar"]',
    'from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]',
    '/menu/chilli-jars.jpeg',
    true,
    'Signature jars',
    20,
    true,
    10
  ),
  (
    'belacan-chilli-big',
    'Belacan Chilli Big',
    8.00,
    'Medium',
    'Value',
    'Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth. Large jar.',
    '["Umami rich","Traditional","Kitchen staple"]',
    '["Belacan","Dried chilli","Garlic","Onion","Sugar"]',
    'from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]',
    '/menu/chilli-jars.jpeg',
    true,
    'Signature jars',
    18,
    true,
    20
  ),
  (
    'hae-bee-hiam-big',
    'HaeBeeHiam (Spicy Dried Prawn Chilli) Big',
    10.00,
    'Hot',
    'Artisan Choice',
    'Crispy dried shrimp relish with deep umami, sweet spice and a fragrant, crunchy finish. Large jar.',
    '["Snackable","Shelf friendly","Giftable"]',
    '["Dried shrimp","Chilli flakes","Garlic","Sugar","Oil"]',
    'from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]',
    '/menu/hae-bee-hiam.jpeg',
    true,
    'Signature jars',
    12,
    true,
    30
  ),
  (
    'thai-spicy-chilli-small',
    'Thai Spicy Chilli Dipping Sauce Small',
    4.00,
    'Hot',
    'Thai Inspired',
    'Authentic Thai-style chilli dipping sauce with bold, fragrant heat. Small jar.',
    '["Thai inspired","Aromatic","Great for dipping"]',
    '["Thai chilli","Garlic","Fish sauce","Sugar","Lime"]',
    'from-[#fff7eb] via-[#ffe4a3] to-[#f5c842]',
    '',
    false,
    'Signature jars',
    15,
    true,
    40
  ),
  (
    'thai-spicy-chilli-big',
    'Thai Spicy Chilli Dipping Sauce Big',
    8.00,
    'Hot',
    'Thai Inspired',
    'Authentic Thai-style chilli dipping sauce with bold, fragrant heat. Large jar.',
    '["Thai inspired","Aromatic","Great for dipping"]',
    '["Thai chilli","Garlic","Fish sauce","Sugar","Lime"]',
    'from-[#fff7eb] via-[#ffe4a3] to-[#f5c842]',
    '',
    false,
    'Signature jars',
    10,
    true,
    50
  )
ON CONFLICT (slug) DO UPDATE
  SET
    name           = EXCLUDED.name,
    price          = EXCLUDED.price,
    heat           = EXCLUDED.heat,
    badge          = EXCLUDED.badge,
    description    = EXCLUDED.description,
    notes          = EXCLUDED.notes,
    ingredients    = EXCLUDED.ingredients,
    palette        = EXCLUDED.palette,
    image_url      = EXCLUDED.image_url,
    featured       = EXCLUDED.featured,
    collection     = EXCLUDED.collection,
    stock_quantity = EXCLUDED.stock_quantity,
    active         = EXCLUDED.active,
    sort_order     = EXCLUDED.sort_order,
    updated_at     = now();
