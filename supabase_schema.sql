-- Aurova Project Schema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  discount_percent NUMERIC,
  image TEXT,
  category TEXT,
  rating NUMERIC DEFAULT 0,
  review_count INT DEFAULT 0,
  in_stock BOOLEAN DEFAULT TRUE,
  badge TEXT,
  description TEXT,
  colors TEXT[],
  style TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Articles Table
CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT,
  image TEXT,
  category TEXT,
  date TEXT,
  read_time TEXT,
  body TEXT,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image TEXT,
  count INT DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Palettes Table
CREATE TABLE IF NOT EXISTS palettes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  colors TEXT[],
  mood TEXT,
  space_type TEXT,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Banners Table
CREATE TABLE IF NOT EXISTS banners (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT,
  button_label TEXT,
  href TEXT,
  image TEXT,
  active BOOLEAN DEFAULT TRUE,
  placement TEXT CHECK (placement IN ('home', 'trends')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trends Categories Table
CREATE TABLE IF NOT EXISTS trends_categories (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  icon_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Design Guides Table
CREATE TABLE IF NOT EXISTS design_guides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  discount_price NUMERIC,
  pdf_url TEXT,
  cover_image TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customer TEXT NOT NULL,
  email TEXT NOT NULL,
  items JSONB NOT NULL,
  total_usd NUMERIC NOT NULL,
  status TEXT DEFAULT 'Processing' CHECK (status IN ('Processing', 'Shipped', 'Delivered', 'Cancelled')),
  date TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin Codes Table
CREATE TABLE IF NOT EXISTS admin_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  code TEXT NOT NULL,
  is_super BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin Sessions Table
CREATE TABLE IF NOT EXISTS admin_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_name TEXT NOT NULL,
  login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  logout_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INT,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS POLICIES (Example: Enable RLS and set public read)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Products" ON products FOR SELECT USING (true);

ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Articles" ON articles FOR SELECT USING (true);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Categories" ON categories FOR SELECT USING (true);

ALTER TABLE palettes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Palettes" ON palettes FOR SELECT USING (true);

ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Banners" ON banners FOR SELECT USING (true);

ALTER TABLE trends_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Trends Categories" ON trends_categories FOR SELECT USING (true);

ALTER TABLE design_guides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Design Guides" ON design_guides FOR SELECT USING (true);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
-- Orders should typically be restricted to authenticated users or specific policies
CREATE POLICY "Authenticated Read Orders" ON orders FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public Insert Orders" ON orders FOR INSERT WITH CHECK (true);

-- Admin Codes RLS
ALTER TABLE admin_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Read Admin Codes" ON admin_codes FOR SELECT USING (true);

-- Admin Sessions RLS
ALTER TABLE admin_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Insert Admin Sessions" ON admin_sessions FOR INSERT WITH CHECK (true);
CREATE POLICY "Public Update Admin Sessions" ON admin_sessions FOR UPDATE USING (true);
CREATE POLICY "Public Read Admin Sessions" ON admin_sessions FOR SELECT USING (true);

-- Seed Initial Admin Codes
INSERT INTO admin_codes (name, code, is_super) 
VALUES 
  ('Zeph', '9847205163', TRUE),
  ('Andrea', '7319046825', FALSE),
  ('Erica', '5609813472', FALSE),
  ('Prince', '4187392650', FALSE)
ON CONFLICT (name) DO UPDATE SET code = EXCLUDED.code, is_super = EXCLUDED.is_super;
