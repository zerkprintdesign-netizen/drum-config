/**
 * Generic cymbal brand adapter utility.
 * Converts any cymbal brand JSON database (following the shared cymbal schema)
 * into Product[] compatible with mock-data.ts.
 *
 * Schema expected:
 *   db.cymbalLines[] — each line has: id, name, tier, alloy, finish, toneProfile, notes
 *     and cymbal type arrays: hiHats[], rides[], crashes[], splashes[], chinas[]
 *   Each cymbal entry: { id, size, model, variant?, tone?, notes?, msrp?, flagship? }
 */
import type { Product } from "@/types";

// ── Category mapping ──────────────────────────────────────────────────────────

const CYMBAL_TYPE_CATEGORIES: Record<string, string> = {
  hiHats: "c-hihat",
  rides: "c-ride",
  crashes: "c-crash",
  splashes: "c-splash",
  chinas: "c-china",
};

// ── Per-line products ─────────────────────────────────────────────────────────

function lineProducts(
  line: any,
  brandId: string,
  brandSlug: string,
): Product[] {
  const out: Product[] = [];
  const finishes: string[] = line.finish ? [line.finish] : [];
  const material: string | null = line.alloy ?? null;
  const lineDesc: string | null =
    [line.toneProfile, line.notes].filter(Boolean).join(" ") || null;
  const lineFeatured = line.tier === "professional" || line.tier === "flagship";

  for (const [typeKey, catId] of Object.entries(CYMBAL_TYPE_CATEGORIES)) {
    const cymbals: any[] = line[typeKey] ?? [];
    for (const cymbal of cymbals) {
      const desc: string | null = cymbal.tone ?? cymbal.notes ?? lineDesc;
      out.push({
        id: `${brandSlug}-${line.id}-${cymbal.id}`,
        brand_id: brandId,
        category_id: catId,
        name: cymbal.model,
        model_code: String(cymbal.id).toUpperCase(),
        description: desc,
        image_url: null,
        sizes: [{ diameter: cymbal.size, depth: 0, label: `${cymbal.size}"` }],
        finishes,
        material,
        msrp_gbp: null,
        msrp_usd: cymbal.msrp ?? null,
        affiliate_url_thomann: null,
        affiliate_url_sweetwater: null,
        is_active: true,
        is_featured: lineFeatured && (cymbal.flagship === true),
        created_at: "",
      });
    }
  }

  return out;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function buildCymbalBrandProducts(
  db: any,
  brandId: string,
  brandSlug: string,
): Product[] {
  return (db.cymbalLines ?? []).flatMap((line: any) =>
    lineProducts(line, brandId, brandSlug),
  );
}
