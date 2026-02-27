-- ─────────────────────────────────────────────────────────────────────────────
-- KitPlanner — Initial Schema
-- Run in Supabase SQL editor or via `supabase db push`
-- ─────────────────────────────────────────────────────────────────────────────

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── brands ──────────────────────────────────────────────────────────────────
CREATE TABLE brands (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL UNIQUE,
  slug          text NOT NULL UNIQUE,
  logo_url      text,
  website_url   text,
  country       text,
  is_sponsored  boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ─── categories ──────────────────────────────────────────────────────────────
CREATE TABLE categories (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL UNIQUE,
  slug          text NOT NULL UNIQUE,
  type          text NOT NULL CHECK (type IN ('drum','cymbal','hardware','latin','electronics')),
  icon_name     text,
  sort_order    int NOT NULL DEFAULT 0
);

-- ─── products ────────────────────────────────────────────────────────────────
CREATE TABLE products (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id                 uuid NOT NULL REFERENCES brands(id) ON DELETE CASCADE,
  category_id              uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name                     text NOT NULL,
  model_code               text,
  description              text,
  image_url                text,
  sizes                    jsonb NOT NULL DEFAULT '[]',
  finishes                 jsonb NOT NULL DEFAULT '[]',
  material                 text,
  msrp_gbp                 numeric(10,2),
  msrp_usd                 numeric(10,2),
  affiliate_url_thomann    text,
  affiliate_url_sweetwater text,
  is_active                boolean NOT NULL DEFAULT true,
  is_featured              boolean NOT NULL DEFAULT false,
  created_at               timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX products_brand_idx    ON products(brand_id);
CREATE INDEX products_category_idx ON products(category_id);
CREATE INDEX products_active_idx   ON products(is_active);

-- ─── users (extends Supabase auth.users) ─────────────────────────────────────
CREATE TABLE users (
  id            uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name  text,
  avatar_url    text,
  is_pro        boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ─── kits ────────────────────────────────────────────────────────────────────
CREATE TABLE kits (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid REFERENCES users(id) ON DELETE SET NULL,  -- null = anonymous
  title         text NOT NULL DEFAULT 'My Kit',
  description   text,
  share_slug    text UNIQUE,
  is_public     boolean NOT NULL DEFAULT false,
  drummer_name  text,
  canvas_data   jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX kits_user_idx       ON kits(user_id);
CREATE INDEX kits_share_slug_idx ON kits(share_slug);
CREATE INDEX kits_public_idx     ON kits(is_public) WHERE is_public = true;

-- Trigger to keep updated_at current
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER kits_updated_at
  BEFORE UPDATE ON kits
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── kit_items ────────────────────────────────────────────────────────────────
CREATE TABLE kit_items (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kit_id           uuid NOT NULL REFERENCES kits(id) ON DELETE CASCADE,
  product_id       uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity         int NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  selected_size    jsonb,
  selected_finish  text,
  canvas_x         numeric NOT NULL DEFAULT 0,
  canvas_y         numeric NOT NULL DEFAULT 0,
  canvas_rotation  numeric NOT NULL DEFAULT 0,
  notes            text,
  sort_order       int NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX kit_items_kit_idx ON kit_items(kit_id);

-- ─── ad_placements ────────────────────────────────────────────────────────────
CREATE TABLE ad_placements (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id      uuid REFERENCES brands(id) ON DELETE CASCADE,
  placement     text NOT NULL CHECK (placement IN ('sidebar','category_banner','builder_footer')),
  image_url     text NOT NULL,
  link_url      text NOT NULL,
  category_id   uuid REFERENCES categories(id) ON DELETE SET NULL,
  is_active     boolean NOT NULL DEFAULT true,
  starts_at     timestamptz,
  ends_at       timestamptz
);

-- ─── Row Level Security ───────────────────────────────────────────────────────

ALTER TABLE brands         ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories     ENABLE ROW LEVEL SECURITY;
ALTER TABLE products       ENABLE ROW LEVEL SECURITY;
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE kits           ENABLE ROW LEVEL SECURITY;
ALTER TABLE kit_items      ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_placements  ENABLE ROW LEVEL SECURITY;

-- Public read access to catalogue
CREATE POLICY "public can read brands"      ON brands      FOR SELECT USING (true);
CREATE POLICY "public can read categories"  ON categories  FOR SELECT USING (true);
CREATE POLICY "public can read products"    ON products    FOR SELECT USING (is_active = true);
CREATE POLICY "public can read ads"         ON ad_placements FOR SELECT USING (is_active = true);

-- Kits: public kits readable by all; own kits by user
CREATE POLICY "public kits readable"        ON kits FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "insert own kit"              ON kits FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "update own kit"              ON kits FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "delete own kit"              ON kits FOR DELETE
  USING (auth.uid() = user_id);

-- Kit items follow kit permissions
CREATE POLICY "kit items readable with kit" ON kit_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM kits k
      WHERE k.id = kit_id
        AND (k.is_public = true OR auth.uid() = k.user_id)
    )
  );

CREATE POLICY "insert kit items own kit"    ON kit_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM kits k
      WHERE k.id = kit_id AND auth.uid() = k.user_id
    )
  );

CREATE POLICY "update kit items own kit"    ON kit_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM kits k
      WHERE k.id = kit_id AND auth.uid() = k.user_id
    )
  );

CREATE POLICY "delete kit items own kit"    ON kit_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM kits k
      WHERE k.id = kit_id AND auth.uid() = k.user_id
    )
  );

-- Users can read/update their own profile
CREATE POLICY "read own profile"  ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "insert own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);
