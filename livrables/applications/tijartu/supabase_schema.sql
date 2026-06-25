-- Schema Supabase pour Tijartu
-- À exécuter dans le SQL Editor de Supabase

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'employee')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY,
  name_fr TEXT NOT NULL,
  name_ar TEXT,
  barcode TEXT,
  buy_price INTEGER NOT NULL,
  sell_price INTEGER NOT NULL,
  min_sell_price INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 5,
  category TEXT,
  image_path TEXT,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  total_debt INTEGER DEFAULT 0,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY,
  employee_id UUID NOT NULL REFERENCES users(id),
  client_id UUID REFERENCES clients(id),
  total INTEGER NOT NULL,
  discount INTEGER DEFAULT 0,
  payment_type TEXT NOT NULL CHECK (payment_type IN ('cash', 'credit', 'masrivi', 'bankily')),
  is_credit BOOLEAN DEFAULT FALSE,
  created_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS sale_items (
  id UUID PRIMARY KEY,
  sale_id UUID NOT NULL REFERENCES sales(id),
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS credit_payments (
  id UUID PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES clients(id),
  sale_id UUID REFERENCES sales(id),
  amount INTEGER NOT NULL,
  created_at BIGINT NOT NULL
);

-- Index
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_sales_employee ON sales(employee_id);
CREATE INDEX IF NOT EXISTS idx_sales_created ON sales(created_at);
CREATE INDEX IF NOT EXISTS idx_credit_payments_client ON credit_payments(client_id);

-- Activer Realtime pour les ventes (notifications propriétaire)
ALTER PUBLICATION supabase_realtime ADD TABLE sales;

-- Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_payments ENABLE ROW LEVEL SECURITY;

-- Politique permissive pour le MVP (à durcir en production)
CREATE POLICY "Allow all for authenticated" ON users FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON products FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON clients FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON sales FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON sale_items FOR ALL USING (true);
CREATE POLICY "Allow all for authenticated" ON credit_payments FOR ALL USING (true);
