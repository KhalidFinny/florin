ALTER TABLE species ADD COLUMN reserve INTEGER NOT NULL DEFAULT 0;

ALTER TABLE orders ADD COLUMN pickup_from INTEGER;
ALTER TABLE orders ADD COLUMN pickup_to INTEGER;
ALTER TABLE orders ADD COLUMN held_until INTEGER;
ALTER TABLE orders ADD COLUMN after_hours INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN photo_key TEXT;

CREATE INDEX orders_hold_idx ON orders (status, held_until);
