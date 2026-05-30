CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS change_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  submitted_by TEXT NOT NULL DEFAULT 'admin',
  status TEXT NOT NULL DEFAULT 'pending',
  telegram_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO site_settings (key, value) VALUES
  ('announcement_text', ''),
  ('announcement_active', 'false'),
  ('hero_tagline', 'Homemade with passion'),
  ('hero_subtitle', 'Fresh chilli made in Singapore, delivered to your door.'),
  ('hours_text', 'Mon–Sat: 10am–6pm · Sun: Closed'),
  ('whatsapp_number', '6591234567'),
  ('primary_color', '#9e2a2b'),
  ('catering_note', 'Minimum 30 pax for bento delivery. Contact us for custom catering packages.')
ON CONFLICT (key) DO NOTHING;
