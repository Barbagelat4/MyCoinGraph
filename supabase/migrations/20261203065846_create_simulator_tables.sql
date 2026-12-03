/*
# Create paper trading simulator tables (single-tenant, no auth)

1. New Tables
- `simulator_state`: single row holding the virtual portfolio. `id` is always 1.
  - `initial_balance` (numeric, USD, default 10000)
  - `balance` (numeric, current available cash in USD, default 10000)
- `trades`: history of simulated operations.
  - `side` ('buy' | 'sell'), `asset` ('BTC' | 'ETH' | 'SOL'),
    `quantity` (numeric units), `price` (numeric USD per unit), `created_at`.
- `positions`: open holdings per asset.
  - `asset` (primary key), `quantity`, `avg_cost` (average purchase price in USD).

2. Security
- Enable RLS on all three tables.
- Grant SELECT/INSERT/UPDATE/DELETE to `anon` + `authenticated` (no sign-in app,
  data is intentionally shared educational demo data).
- Policies allow anon + authenticated CRUD because there is no auth flow.

3. Notes
- Positions and balance are updated by the frontend in a small educational app;
  no triggers needed.
*/

CREATE TABLE IF NOT EXISTS simulator_state (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  initial_balance numeric NOT NULL DEFAULT 10000,
  balance numeric NOT NULL DEFAULT 10000,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  side text NOT NULL CHECK (side IN ('buy', 'sell')),
  asset text NOT NULL CHECK (asset IN ('BTC', 'ETH', 'SOL')),
  quantity numeric NOT NULL,
  price numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS positions (
  asset text PRIMARY KEY CHECK (asset IN ('BTC', 'ETH', 'SOL')),
  quantity numeric NOT NULL DEFAULT 0,
  avg_cost numeric NOT NULL DEFAULT 0
);

ALTER TABLE simulator_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE positions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON simulator_state TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON trades TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON positions TO anon, authenticated;

DROP POLICY IF EXISTS "simulator_state_read" ON simulator_state;
CREATE POLICY "simulator_state_read" ON simulator_state
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "simulator_state_write" ON simulator_state;
CREATE POLICY "simulator_state_write" ON simulator_state
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "simulator_state_update" ON simulator_state;
CREATE POLICY "simulator_state_update" ON simulator_state
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "trades_read" ON trades;
CREATE POLICY "trades_read" ON trades
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "trades_insert" ON trades;
CREATE POLICY "trades_insert" ON trades
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "trades_delete" ON trades;
CREATE POLICY "trades_delete" ON trades
FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "positions_read" ON positions;
CREATE POLICY "positions_read" ON positions
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "positions_insert" ON positions;
CREATE POLICY "positions_insert" ON positions
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "positions_update" ON positions;
CREATE POLICY "positions_update" ON positions
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "positions_delete" ON positions;
CREATE POLICY "positions_delete" ON positions
FOR DELETE TO anon, authenticated USING (true);
