/**
 * Generic percussion brand adapter utility.
 * Converts any brand JSON database that has a `percussion` section
 * (following the shared percussion schema) into Product[] entries.
 *
 * Schema expected (db.percussion):
 *   congas[], bongos[], cajons[], cowbells[], djembes[], tambourines[]
 *   Each entry: { id, name, series, material, finish?, description?, sizes[], msrp?, flagship? }
 *
 * Also handles db.hardware.bassDrumPedals[] (cajon kick pedals → c-pedal-single).
 */
import type { Product } from "@/types";

// ── Category mapping ──────────────────────────────────────────────────────────

const PERC_TYPE_CATEGORIES: Record<string, string> = {
  congas: "c-conga",
  bongos: "c-bongo",
  cajons: "c-cajon",
  cowbells: "c-cowbell",
  djembes: "c-djembe",
  tambourines: "c-tambourine",
};

// ── Per-item product builder ───────────────────────────────────────────────────

function percItem(
  item: any,
  catId: string,
  brandId: string,
  brandSlug: string,
): Product {
  const sizes = (item.sizes ?? []).map((s: any) => ({
    diameter: s.diameter ?? 0,
    depth: s.depth ?? 0,
    label: s.label ?? "",
  }));

  return {
    id: `${brandSlug}-perc-${item.id}`,
    brand_id: brandId,
    category_id: catId,
    name: item.name,
    model_code: String(item.id).toUpperCase(),
    description: item.description ?? null,
    image_url: null,
    sizes,
    finishes: item.finish ? [item.finish] : [],
    material: item.material ?? null,
    msrp_gbp: null,
    msrp_usd: item.msrp ?? null,
    affiliate_url_thomann: null,
    affiliate_url_sweetwater: null,
    is_active: true,
    is_featured: item.flagship === true,
    created_at: "",
  };
}

// ── Hardware pedal builder ────────────────────────────────────────────────────

function pedalItem(
  item: any,
  brandId: string,
  brandSlug: string,
): Product {
  const catId = item.type === "double" ? "c-pedal-double" : "c-pedal-single";
  return {
    id: `${brandSlug}-hw-${item.id}`,
    brand_id: brandId,
    category_id: catId,
    name: item.name,
    model_code: String(item.id).toUpperCase(),
    description: item.notes ?? null,
    image_url: null,
    sizes: [],
    finishes: [],
    material: null,
    msrp_gbp: null,
    msrp_usd: item.msrp ?? null,
    affiliate_url_thomann: null,
    affiliate_url_sweetwater: null,
    is_active: true,
    is_featured: false,
    created_at: "",
  };
}

// ── Public API ────────────────────────────────────────────────────────────────

export function buildPercussionBrandProducts(
  db: any,
  brandId: string,
  brandSlug: string,
): Product[] {
  const out: Product[] = [];

  const perc = db.percussion ?? {};
  for (const [typeKey, catId] of Object.entries(PERC_TYPE_CATEGORIES)) {
    const items: any[] = perc[typeKey] ?? [];
    for (const item of items) {
      out.push(percItem(item, catId as string, brandId, brandSlug));
    }
  }

  // Hardware pedals embedded in the percussion DB (e.g. Meinl cajon kick pedal)
  const pedals: any[] = db.hardware?.bassDrumPedals ?? [];
  for (const pedal of pedals) {
    out.push(pedalItem(pedal, brandId, brandSlug));
  }

  return out;
}
