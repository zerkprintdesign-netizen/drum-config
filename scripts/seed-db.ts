/**
 * Seed the Supabase database with brands, categories, and products.
 * Run once: pnpm exec tsx scripts/seed-db.ts
 *
 * Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local
 */

import { readFileSync } from "fs";
import { join } from "path";
import { createClient } from "@supabase/supabase-js";
import { BRANDS, CATEGORIES, PRODUCTS_WITH_RELATIONS } from "../src/lib/mock-data";

// ── Load .env.local ────────────────────────────────────────────────────────
const envRaw = readFileSync(join(process.cwd(), ".env.local"), "utf8");
const env: Record<string, string> = {};
for (const line of envRaw.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIdx = trimmed.indexOf("=");
  if (eqIdx === -1) continue;
  env[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
}

const SUPABASE_URL = env["NEXT_PUBLIC_SUPABASE_URL"];
const SERVICE_KEY = env["SUPABASE_SERVICE_ROLE_KEY"];
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Missing SUPABASE_URL or SERVICE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false },
});

// ── Helpers ────────────────────────────────────────────────────────────────
async function insertBrands() {
  console.log("Inserting brands...");
  const rows = BRANDS.map((b) => ({
    name: b.name,
    slug: b.slug,
    website_url: b.website_url ?? null,
    country: b.country ?? null,
    is_sponsored: b.is_sponsored ?? false,
  }));
  const { data, error } = await supabase
    .from("brands")
    .upsert(rows, { onConflict: "slug" })
    .select("id, slug");
  if (error) throw new Error(`brands: ${error.message}`);
  console.log(`  ✓ ${data!.length} brands`);
  return new Map(data!.map((r) => [r.slug, r.id as string]));
}

async function insertCategories() {
  console.log("Inserting categories...");
  const rows = CATEGORIES.map((c) => ({
    name: c.name,
    slug: c.slug,
    type: c.type,
    icon_name: c.icon_name ?? null,
    sort_order: c.sort_order ?? 0,
  }));
  const { data, error } = await supabase
    .from("categories")
    .upsert(rows, { onConflict: "slug" })
    .select("id, slug");
  if (error) throw new Error(`categories: ${error.message}`);
  console.log(`  ✓ ${data!.length} categories`);
  return new Map(data!.map((r) => [r.slug, r.id as string]));
}

async function insertProducts(
  brandSlugToId: Map<string, string>,
  categorySlugToId: Map<string, string>
) {
  console.log("Inserting products...");

  // Build slug lookups from mock IDs (e.g. "b-pearl" → "pearl")
  const brandIdToSlug = new Map(BRANDS.map((b) => [b.id, b.slug]));
  const categoryIdToSlug = new Map(CATEGORIES.map((c) => [c.id, c.slug]));

  const rows = PRODUCTS_WITH_RELATIONS
    .filter((p) => {
      const bSlug = brandIdToSlug.get(p.brand_id);
      const cSlug = categoryIdToSlug.get(p.category_id);
      return bSlug && cSlug && brandSlugToId.has(bSlug) && categorySlugToId.has(cSlug);
    })
    .map((p) => ({
      brand_id: brandSlugToId.get(brandIdToSlug.get(p.brand_id)!)!,
      category_id: categorySlugToId.get(categoryIdToSlug.get(p.category_id)!)!,
      name: p.name,
      model_code: p.model_code ?? null,
      description: p.description ?? null,
      image_url: p.image_url ?? null,
      sizes: p.sizes ?? [],
      finishes: p.finishes ?? [],
      material: p.material ?? null,
      msrp_gbp: p.msrp_gbp ?? null,
      msrp_usd: p.msrp_usd ?? null,
      affiliate_url_thomann: p.affiliate_url_thomann ?? null,
      affiliate_url_sweetwater: p.affiliate_url_sweetwater ?? null,
      is_active: p.is_active ?? true,
      is_featured: p.is_featured ?? false,
    }));

  console.log(`  Preparing ${rows.length} products...`);

  // Insert in batches of 100
  const BATCH = 100;
  let inserted = 0;
  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const { error } = await supabase.from("products").insert(batch);
    if (error) throw new Error(`products batch ${i / BATCH + 1}: ${error.message}`);
    inserted += batch.length;
    process.stdout.write(`  ✓ ${inserted}/${rows.length}\r`);
  }
  console.log(`  ✓ ${inserted} products inserted`);
}

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  console.log(`\nSeeding → ${SUPABASE_URL}\n`);
  const brandMap = await insertBrands();
  const categoryMap = await insertCategories();
  await insertProducts(brandMap, categoryMap);
  console.log("\nDone.");
}

main().catch((e) => {
  console.error("\nSeed failed:", e.message);
  process.exit(1);
});
