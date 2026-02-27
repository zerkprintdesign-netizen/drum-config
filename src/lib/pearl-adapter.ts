/**
 * Converts pearl-database.json into Product[] compatible with mock-data.ts.
 * Each shell series produces individual drum products (kick, snare, toms, floor toms).
 * Snare models and hardware items are also converted.
 */
import type { Product, ProductSize } from "@/types";
// JSON import — TypeScript resolves via resolveJsonModule
import pearlDbRaw from "@/data/pearl-database.json";
const pearlDb = pearlDbRaw as unknown as PearlDb;

// ── Pearl JSON types ──────────────────────────────────────────────────────────

interface PearlFinish {
  id: string;
  name: string;
  hex: string;
  type: string;
}

interface PearlPackSizes {
  bassDrum?: Array<{ d: number; h: number }>;
  toms?: Array<{ d: number; h: number }>;
  floorToms?: Array<{ d: number; h: number }>;
  snare?: Array<{ d: number; h: number }>;
}

interface PearlShellPack {
  sku: string;
  config: string;
  sizes: PearlPackSizes;
  msrp?: number;
}

interface PearlSeries {
  id: string;
  name: string;
  tier: string;
  shellConstruction: { material: string; plies?: number };
  finishes: PearlFinish[];
  shellPacks: PearlShellPack[];
  toneProfile?: string;
  notes?: string;
}

interface PearlSnareModel {
  id: string;
  material: string;
  d: number;
  h: number;
  tone?: string;
  msrp?: number;
}

interface PearlSnareGroup {
  series: string;
  description?: string;
  models: PearlSnareModel[];
}

interface PearlHardwareItem {
  id: string;
  name: string;
  series?: string;
  tier?: string;
  type?: string;
  msrp?: number;
}

interface PearlDb {
  shellSeries: PearlSeries[];
  snareDrums: Record<string, PearlSnareGroup>;
  hardware: {
    bassDrumPedals: PearlHardwareItem[];
    hiHatStands: PearlHardwareItem[];
    snareStands: PearlHardwareItem[];
    cymbalStands: PearlHardwareItem[];
    thrones: PearlHardwareItem[];
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const PEARL_BRAND_ID = "b-pearl";

function uniqueSizes(packs: PearlShellPack[], key: keyof PearlPackSizes): ProductSize[] {
  const seen = new Set<string>();
  const out: ProductSize[] = [];
  for (const pack of packs) {
    const arr = pack.sizes[key] ?? [];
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

function finishNames(finishes: PearlFinish[]): string[] {
  return finishes.map((f) => f.name);
}

function lowestMsrp(packs: PearlShellPack[]): number | null {
  const values = packs.map((p) => p.msrp).filter((v): v is number => typeof v === "number");
  return values.length > 0 ? Math.min(...values) : null;
}

let _idCounter = 0;
function nextId(prefix: string): string {
  return `${prefix}-${++_idCounter}`;
}

// ── Shell series → individual drum products ───────────────────────────────────

function seriesProducts(series: PearlSeries): Product[] {
  const out: Product[] = [];
  const finishes = finishNames(series.finishes);
  const material = series.shellConstruction.material;
  const desc = [series.toneProfile, series.notes].filter(Boolean).join(" ");
  const msrp = lowestMsrp(series.shellPacks);

  // Kick drum
  const kickSizes = uniqueSizes(series.shellPacks, "bassDrum");
  if (kickSizes.length > 0) {
    out.push({
      id: nextId(`pearl-${series.id}-kick`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-kick",
      name: `${series.name} Kick Drum`,
      model_code: null,
      description: desc || null,
      image_url: null,
      sizes: kickSizes,
      finishes,
      material,
      msrp_gbp: null,
      msrp_usd: msrp,
      affiliate_url_thomann: null,
      affiliate_url_sweetwater: null,
      is_active: true,
      is_featured: series.tier === "professional",
      created_at: "",
    });
  }

  // Snare drum (from shell packs)
  const snareSizes = uniqueSizes(series.shellPacks, "snare");
  if (snareSizes.length > 0) {
    out.push({
      id: nextId(`pearl-${series.id}-snare`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-snare",
      name: `${series.name} Snare Drum`,
      model_code: null,
      description: desc || null,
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

  // Rack toms
  const tomSizes = uniqueSizes(series.shellPacks, "toms");
  if (tomSizes.length > 0) {
    out.push({
      id: nextId(`pearl-${series.id}-tom`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-tom-rack",
      name: `${series.name} Tom (Rack)`,
      model_code: null,
      description: desc || null,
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

  // Floor toms
  const floorSizes = uniqueSizes(series.shellPacks, "floorToms");
  if (floorSizes.length > 0) {
    out.push({
      id: nextId(`pearl-${series.id}-floor`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-tom-floor",
      name: `${series.name} Floor Tom`,
      model_code: null,
      description: desc || null,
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

function snareProducts(): Product[] {
  const out: Product[] = [];
  for (const group of Object.values(pearlDb.snareDrums)) {
    for (const model of group.models) {
      out.push({
        id: nextId(`pearl-snare-${model.id}`),
        brand_id: PEARL_BRAND_ID,
        category_id: "c-snare",
        name: `Pearl ${group.series}`,
        model_code: model.id.toUpperCase(),
        description: model.tone ?? group.description ?? null,
        image_url: null,
        sizes: [{ label: `${model.d}"×${model.h}"`, diameter: model.d, depth: model.h }],
        finishes: [],
        material: model.material,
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

function hardwareProducts(): Product[] {
  const out: Product[] = [];
  const hw = pearlDb.hardware;

  for (const pedal of hw.bassDrumPedals ?? []) {
    const catId = pedal.type === "double" ? "c-pedal-double" : "c-pedal-single";
    out.push({
      id: nextId(`pearl-pedal-${pedal.id}`),
      brand_id: PEARL_BRAND_ID,
      category_id: catId,
      name: `Pearl ${pedal.name}`,
      model_code: pedal.id.toUpperCase(),
      description: null,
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
      id: nextId(`pearl-hhstand-${stand.id}`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-hihat-stand",
      name: `Pearl ${stand.name}`,
      model_code: stand.id.toUpperCase(),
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
      id: nextId(`pearl-sstand-${stand.id}`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-snare-stand",
      name: `Pearl ${stand.name}`,
      model_code: stand.id.toUpperCase(),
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
      id: nextId(`pearl-cymstand-${stand.id}`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-cymbal-boom",
      name: `Pearl ${stand.name}`,
      model_code: stand.id.toUpperCase(),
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
      id: nextId(`pearl-throne-${throne.id}`),
      brand_id: PEARL_BRAND_ID,
      category_id: "c-throne",
      name: `Pearl ${throne.name}`,
      model_code: throne.id.toUpperCase(),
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

export const PEARL_PRODUCTS: Product[] = [
  ...pearlDb.shellSeries.flatMap(seriesProducts),
  ...snareProducts(),
  ...hardwareProducts(),
];
