/**
 * Generic brand adapter utility.
 * Converts any brand JSON database (following the shared schema) into Product[].
 * Handles:
 *   - direct `shellPacks` arrays OR `configurations` objects (Mapex Saturn V)
 *   - `finishes` arrays OR `finishCategories` objects (Gretsch/Tama/Sonor flagship series)
 *   - `snareDrums` as Array (all new brands) or Record (Pearl)
 */
import type { Product, ProductSize } from "@/types";

// ── Normalise finishes ────────────────────────────────────────────────────────

function normalizeFinishes(series: any): string[] {
  if (Array.isArray(series.finishes)) {
    return series.finishes.map((f: any) => String(f.name));
  }
  if (series.finishCategories) {
    const names: string[] = [];
    for (const cat of Object.values(series.finishCategories) as any[]) {
      const items: any[] = cat.examples ?? cat.finishes ?? [];
      for (const f of items) names.push(String(f.name));
    }
    return names;
  }
  return [];
}

// ── Normalise shell packs ─────────────────────────────────────────────────────

function normalizeShellPacks(series: any): any[] {
  if (Array.isArray(series.shellPacks)) return series.shellPacks;
  if (series.configurations) {
    const packs: any[] = [];
    for (const config of Object.values(series.configurations) as any[]) {
      if (Array.isArray((config as any).shellPacks)) {
        packs.push(...(config as any).shellPacks);
      }
    }
    return packs;
  }
  return [];
}

// ── Size helpers ──────────────────────────────────────────────────────────────

function uniqueSizes(packs: any[], key: string): ProductSize[] {
  const seen = new Set<string>();
  const out: ProductSize[] = [];
  for (const pack of packs) {
    const arr: Array<{ d: number; h: number }> = pack.sizes?.[key] ?? [];
    for (const s of arr) {
      const k = `${s.d}x${s.h}`;
      if (!seen.has(k)) {
        seen.add(k);
        out.push({ label: `${s.d}"×${s.h}"`, diameter: s.d, depth: s.h });
      }
    }
  }
  return out;
}

function lowestMsrp(packs: any[]): number | null {
  const values = packs
    .map((p: any) => p.msrp ?? p.msrp_from)
    .filter((v): v is number => typeof v === "number");
  return values.length > 0 ? Math.min(...values) : null;
}

// ── Shell series → drum products ──────────────────────────────────────────────

function seriesProducts(series: any, brandId: string, brandSlug: string): Product[] {
  const out: Product[] = [];
  const sid = series.id as string;
  const finishes = normalizeFinishes(series);
  const packs = normalizeShellPacks(series);
  const material: string | null = series.shellConstruction?.material ?? null;
  const desc: string | null =
    [series.toneProfile, series.notes].filter(Boolean).join(" ") || null;
  const msrp = lowestMsrp(packs);
  const featured = series.tier === "professional" || series.tier === "flagship";

  const kickSizes = uniqueSizes(packs, "bassDrum");
  if (kickSizes.length > 0) {
    out.push({
      id: `${brandSlug}-${sid}-kick`,
      brand_id: brandId,
      category_id: "c-kick",
      name: `${series.name} Kick Drum`,
      model_code: null,
      description: desc,
      image_url: null,
      sizes: kickSizes,
      finishes,
      material,
      msrp_gbp: null,
      msrp_usd: msrp,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: featured,
      created_at: "",
    });
  }

  const snareSizes = uniqueSizes(packs, "snare");
  if (snareSizes.length > 0) {
    out.push({
      id: `${brandSlug}-${sid}-snare-shell`,
      brand_id: brandId,
      category_id: "c-snare",
      name: `${series.name} Snare Drum`,
      model_code: null,
      description: desc,
      image_url: null,
      sizes: snareSizes,
      finishes,
      material,
      msrp_gbp: null,
      msrp_usd: null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  const tomSizes = uniqueSizes(packs, "toms");
  if (tomSizes.length > 0) {
    out.push({
      id: `${brandSlug}-${sid}-tom`,
      brand_id: brandId,
      category_id: "c-tom-rack",
      name: `${series.name} Tom (Rack)`,
      model_code: null,
      description: desc,
      image_url: null,
      sizes: tomSizes,
      finishes,
      material,
      msrp_gbp: null,
      msrp_usd: null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  const floorSizes = uniqueSizes(packs, "floorToms");
  if (floorSizes.length > 0) {
    out.push({
      id: `${brandSlug}-${sid}-floor`,
      brand_id: brandId,
      category_id: "c-tom-floor",
      name: `${series.name} Floor Tom`,
      model_code: null,
      description: desc,
      image_url: null,
      sizes: floorSizes,
      finishes,
      material,
      msrp_gbp: null,
      msrp_usd: null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  return out;
}

// ── Standalone snare drums ────────────────────────────────────────────────────

function snareProducts(db: any, brandId: string, brandSlug: string): Product[] {
  const out: Product[] = [];
  // Pearl uses a Record; all new brands use an Array
  const groups: any[] = Array.isArray(db.snareDrums)
    ? db.snareDrums
    : Object.values(db.snareDrums ?? {});

  const brandName: string = db._meta?.brand ?? brandSlug;
  for (const group of groups) {
    const seriesName: string = group.series ?? "Snare";
    const groupDesc: string | null = group.description ?? null;
    for (const model of group.models ?? []) {
      out.push({
        id: `${brandSlug}-snare-${model.id}`,
        brand_id: brandId,
        category_id: "c-snare",
        name: `${brandName} ${seriesName}`,
        model_code: String(model.id).toUpperCase(),
        description: model.tone ?? groupDesc,
        image_url: null,
        sizes: [{ label: `${model.d}"×${model.h}"`, diameter: model.d, depth: model.h }],
        finishes: [],
        material: model.material ?? group.shellMaterial ?? null,
        msrp_gbp: null,
        msrp_usd: model.msrp ?? null,
        affiliate_url_thomann: null,
        affiliate_url_sweetwater: null,
        is_active: true,
        is_featured: false,
        created_at: "",
      });
    }
  }
  return out;
}

// ── Hardware ──────────────────────────────────────────────────────────────────

function hardwareProducts(db: any, brandId: string, brandSlug: string): Product[] {
  const out: Product[] = [];
  const hw = db.hardware ?? {};
  const brandName: string = db._meta?.brand ?? brandSlug;

  for (const pedal of hw.bassDrumPedals ?? []) {
    out.push({
      id: `${brandSlug}-pedal-${pedal.id}`,
      brand_id: brandId,
      category_id: pedal.type === "double" ? "c-pedal-double" : "c-pedal-single",
      name: `${brandName} ${pedal.name}`,
      model_code: String(pedal.id).toUpperCase(),
      description: pedal.notes ?? pedal.description ?? null,
      image_url: null,
      sizes: [],
      finishes: [],
      material: null,
      msrp_gbp: null,
      msrp_usd: pedal.msrp ?? null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  for (const stand of hw.hiHatStands ?? []) {
    out.push({
      id: `${brandSlug}-hhstand-${stand.id}`,
      brand_id: brandId,
      category_id: "c-hihat-stand",
      name: `${brandName} ${stand.name}`,
      model_code: String(stand.id).toUpperCase(),
      description: null,
      image_url: null,
      sizes: [],
      finishes: [],
      material: null,
      msrp_gbp: null,
      msrp_usd: stand.msrp ?? null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  for (const stand of hw.snareStands ?? []) {
    out.push({
      id: `${brandSlug}-sstand-${stand.id}`,
      brand_id: brandId,
      category_id: "c-snare-stand",
      name: `${brandName} ${stand.name}`,
      model_code: String(stand.id).toUpperCase(),
      description: null,
      image_url: null,
      sizes: [],
      finishes: [],
      material: null,
      msrp_gbp: null,
      msrp_usd: stand.msrp ?? null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  for (const stand of hw.cymbalStands ?? []) {
    out.push({
      id: `${brandSlug}-cymstand-${stand.id}`,
      brand_id: brandId,
      category_id: "c-cymbal-boom",
      name: `${brandName} ${stand.name}`,
      model_code: String(stand.id).toUpperCase(),
      description: null,
      image_url: null,
      sizes: [],
      finishes: [],
      material: null,
      msrp_gbp: null,
      msrp_usd: stand.msrp ?? null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  for (const throne of hw.thrones ?? []) {
    out.push({
      id: `${brandSlug}-throne-${throne.id}`,
      brand_id: brandId,
      category_id: "c-throne",
      name: `${brandName} ${throne.name}`,
      model_code: String(throne.id).toUpperCase(),
      description: null,
      image_url: null,
      sizes: [],
      finishes: [],
      material: null,
      msrp_gbp: null,
      msrp_usd: throne.msrp ?? null,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: false,
      created_at: "",
    });
  }

  return out;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function buildBrandProducts(
  db: any,
  brandId: string,
  brandSlug: string,
): Product[] {
  const series: Product[] = (db.shellSeries ?? []).flatMap((s: any) =>
    seriesProducts(s, brandId, brandSlug),
  );
  return [
    ...series,
    ...snareProducts(db, brandId, brandSlug),
    ...hardwareProducts(db, brandId, brandSlug),
  ];
}
