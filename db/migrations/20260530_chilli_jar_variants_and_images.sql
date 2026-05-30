-- Chilli jar variants and image updates
-- Run date: 2026-05-30
-- Idempotent: uses ON CONFLICT DO UPDATE

INSERT INTO products (
  slug, name, price, heat, badge, description,
  notes, ingredients, palette, image_url,
  featured, collection, stock_quantity, active, sort_order
)
VALUES
  (
    'belacan-chilli-small',
    'Belacan Chilli Small (100g)',
    5.00,
    'Hot',
    'Classic',
    'Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth. 100g jar.',
    '["Umami rich","Traditional","Kitchen staple"]',
    '["Dried Shrimp Paste","Chilli"]',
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
    'Belacan Chilli Big (200g)',
    9.00,
    'Hot',
    'Value',
    'Roasted shrimp paste blended into a savory, pungent chilli with Peranakan depth. 200g jar.',
    '["Umami rich","Traditional","Kitchen staple"]',
    '["Dried Shrimp Paste","Chilli"]',
    'from-[#f6ebe8] via-[#ffd6c9] to-[#f2b09b]',
    '/menu/chilli-jars.jpeg',
    true,
    'Signature jars',
    18,
    true,
    20
  ),
  (
    'thai-spicy-chilli-small',
    'Thai Spicy Chilli Dipping Sauce (120g)',
    4.00,
    'Mild',
    'Thai Inspired',
    'Authentic Thai-style chilli dipping sauce with bold, fragrant heat. 120g jar.',
    '["Thai inspired","Aromatic","Great for dipping"]',
    '["Green Chilli","Red Chilli","Garlic","Fish Sauce","Lime Juice","Cilantro"]',
    'from-[#fff7eb] via-[#ffe4a3] to-[#f5c842]',
    '/menu/thai-spicy-chilli.jpeg',
    false,
    'Signature jars',
    15,
    true,
    30
  ),
  (
    'hae-bee-hiam-small',
    'HaeBeeHiam (Spicy Dried Prawn Chilli) Small (120g)',
    6.00,
    'Mild',
    'Artisan Choice',
    'Crispy dried shrimp relish with deep umami, sweet spice and a fragrant, crunchy finish. 120g jar.',
    '["Snackable","Shelf friendly","Giftable"]',
    '["Dried Chilli","Big Chilli","Dried Shrimp Paste","Candle Nut","Shallot","Garlic","Dried Prawn","Palm Sugar"]',
    'from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]',
    '/menu/hae-bee-hiam.jpeg',
    true,
    'Signature jars',
    12,
    true,
    40
  ),
  (
    'hae-bee-hiam-big',
    'HaeBeeHiam (Spicy Dried Prawn Chilli) Big (240g)',
    10.00,
    'Medium',
    'Artisan Choice',
    'Crispy dried shrimp relish with deep umami, sweet spice and a fragrant, crunchy finish. 240g jar.',
    '["Snackable","Shelf friendly","Giftable"]',
    '["Dried Chilli","Big Chilli","Dried Shrimp Paste","Candle Nut","Shallot","Garlic","Dried Prawn","Palm Sugar"]',
    'from-[#fff0d9] via-[#ffd98a] to-[#f0ad57]',
    '/menu/hae-bee-hiam.jpeg',
    true,
    'Signature jars',
    12,
    true,
    50
  ),
  (
    'sambal-chilli-small',
    'Sambal Chilli Small (100g)',
    5.00,
    'Medium',
    'Homestyle',
    'Bold Singaporean sambal with layered chilli heat, shallots and shrimp paste. 100g jar.',
    '["Bold & spicy","Homestyle","Versatile"]',
    '["Shallot","Garlic","Red Chilli","Dried Chilli","Chilli Padi","Dried Shrimp Paste","Sugar"]',
    'from-[#ffe8e8] via-[#ffb3b3] to-[#f07070]',
    '/menu/sambal-chilli.jpeg',
    true,
    'Signature jars',
    15,
    true,
    60
  ),
  (
    'sambal-chilli-big',
    'Sambal Chilli Big (200g)',
    9.00,
    'Hot',
    'Homestyle',
    'Bold Singaporean sambal with layered chilli heat, shallots and shrimp paste. 200g jar.',
    '["Bold & spicy","Homestyle","Versatile"]',
    '["Shallot","Garlic","Red Chilli","Dried Chilli","Chilli Padi","Dried Shrimp Paste","Sugar"]',
    'from-[#ffe8e8] via-[#ffb3b3] to-[#f07070]',
    '/menu/sambal-chilli.jpeg',
    true,
    'Signature jars',
    15,
    true,
    70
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

UPDATE products
SET active = false,
    updated_at = now()
WHERE slug IN ('sambal-chilli', 'belachan-chilli', 'hae-bee-hiam', 'thai-chilli', 'thai-spicy-chilli-big');
