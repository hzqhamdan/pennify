CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT,
  color TEXT,
  budget_limit NUMERIC(10,2),
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT DEFAULT 'MYR',
  description TEXT,
  merchant TEXT,
  date DATE NOT NULL,
  source TEXT CHECK (source IN ('manual','csv','pdf','receipt')),
  receipt_url TEXT,
  is_recurring BOOLEAN DEFAULT false,
  recurrence_rule TEXT,
  recurrence_parent_id UUID REFERENCES expenses(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE budget_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  month INT NOT NULL,
  year INT NOT NULL,
  threshold_pct INT DEFAULT 80,
  alerted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE merchant_category_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_normalized TEXT UNIQUE NOT NULL,
  category_name TEXT NOT NULL,
  confidence TEXT CHECK (confidence IN ('high','medium','low')) DEFAULT 'medium',
  hit_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_merchant_cache_lookup ON merchant_category_cache (merchant_normalized);

-- RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE merchant_category_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own categories" ON categories FOR ALL USING (auth.uid() = user_id OR is_system = true);
CREATE POLICY "Users see own expenses" ON expenses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users see own alerts" ON budget_alerts FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Auth users can read cache" ON merchant_category_cache FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can insert cache" ON merchant_category_cache FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update cache" ON merchant_category_cache FOR UPDATE TO authenticated USING (true);

-- Seed system categories
INSERT INTO categories (user_id, name, icon, color, is_system) VALUES
  (NULL, 'Food & Dining', '🍔', '#f97316', true),
  (NULL, 'Transport', '🚗', '#3b82f6', true),
  (NULL, 'Shopping', '🛍️', '#ec4899', true),
  (NULL, 'Entertainment', '🎬', '#a855f7', true),
  (NULL, 'Bills & Utilities', '⚡', '#eab308', true),
  (NULL, 'Health', '💊', '#22c55e', true),
  (NULL, 'Travel', '✈️', '#06b6d4', true),
  (NULL, 'Education', '📚', '#f43f5e', true),
  (NULL, 'Others', '📦', '#6b7280', true);
