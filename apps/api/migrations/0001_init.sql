CREATE TABLE species (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  unit_type TEXT NOT NULL CHECK (unit_type IN ('stem', 'bunch')),
  stems_per_unit INTEGER NOT NULL DEFAULT 1,
  price_per_unit INTEGER NOT NULL,
  units_in_stock INTEGER NOT NULL DEFAULT 0,
  colors TEXT NOT NULL,
  photo_key TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
);

CREATE INDEX species_sort_idx ON species (sort);

CREATE TABLE presets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  note TEXT NOT NULL,
  price INTEGER NOT NULL,
  slots TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch() * 1000)
);

CREATE INDEX presets_sort_idx ON presets (sort);

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  ref TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  note TEXT,
  fulfilment TEXT NOT NULL CHECK (fulfilment IN ('pickup', 'delivery')),
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'confirmed', 'rejected', 'ready', 'collected', 'delivered', 'cancelled')),
  slots TEXT NOT NULL,
  estimate INTEGER NOT NULL,
  final_price INTEGER,
  ready_at INTEGER,
  staff_note TEXT,
  access_token TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE UNIQUE INDEX orders_ref_idx ON orders (ref);
CREATE INDEX orders_status_created_idx ON orders (status, created_at);
CREATE INDEX orders_token_idx ON orders (access_token);

CREATE TABLE order_lines (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  species_id TEXT NOT NULL,
  species_name TEXT NOT NULL,
  stems INTEGER NOT NULL,
  units INTEGER NOT NULL,
  unit_price INTEGER NOT NULL,
  amount INTEGER NOT NULL
);

CREATE INDEX order_lines_order_idx ON order_lines (order_id);
