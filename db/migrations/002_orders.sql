-- Orders and course enrollments for the paid-course checkout.
-- NOT APPLIED. Waiting for the owner's approval before this runs against D1.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course TEXT NOT NULL,
  amount INTEGER NOT NULL,            -- in BDT, whole taka
  currency TEXT NOT NULL DEFAULT 'BDT',
  provider TEXT NOT NULL,
  provider_ref TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending', -- pending | paid | failed | canceled
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  paid_at TEXT DEFAULT '',
  marked_by TEXT DEFAULT '',      -- admin user id when a transfer was marked paid by hand
  marked_at TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

CREATE TABLE IF NOT EXISTS enrollments (
  user_id TEXT NOT NULL,
  course TEXT NOT NULL,
  order_id TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (user_id, course)
);
