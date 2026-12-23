-- Orders and course enrollments for the paid-course checkout.
-- APPLIED 23 December 2026 to the a1ieltslifeskills D1 database, with the
-- owner's go-ahead. Both tables were created empty; no existing row was touched.
-- Every statement is IF NOT EXISTS, so running this again is harmless.
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course TEXT NOT NULL,
  amount INTEGER NOT NULL,            -- what the student actually pays, in BDT, whole taka
  base_amount INTEGER NOT NULL,       -- normal price before any offer
  discount_amount INTEGER NOT NULL DEFAULT 0, -- how much the offer took off this order
  offer_ends_at TEXT DEFAULT '',      -- the offer's end date as it stood when the order was made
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
