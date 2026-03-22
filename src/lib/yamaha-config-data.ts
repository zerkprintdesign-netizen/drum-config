/**
 * Yamaha configurator data layer.
 * Reads yamaha-database.json and exports typed series data
 * for the 3D drum configurator.
 */

import rawDb from "@/data/yamaha-database.json";

// ── Types ─────────────────────────────────────────────────────────────────────

export type FinishType =
  | "lacquer"
  | "satin_lacquer"
  | "natural"
  | "sparkle"
  | "wrap"
  | "natural_uzukuri"
  | "matte"
  | "gloss"
  | "burst";

export interface FinishDef {
  id: string;
  name: string;
  hex: string;
  type: FinishType;
}

export interface DrumSize {
  d: number; // diameter in inches
  h: number; // depth in inches
}

export interface ShellPack {
  sku: string;
  config: string; // "5pc", "4pc", "3pc (bop)" etc.
  sizes: {
    bassDrum: DrumSize[];
    toms: DrumSize[];
    floorToms: DrumSize[];
    snare: DrumSize[];
  };
  msrp: number;
}

export type HardwareColor = "chrome" | "gold" | "black";

export interface YamahaSeries {
  id: string;
  name: string;
  tier: "entry" | "intermediate" | "professional" | "high_end" | "flagship";
  target: string;
  madeIn: string;
  material: string; // simplified single string
  plies: number | null;
  toneProfile: string;
  notes: string;
  finishes: FinishDef[];
  shellPacks: ShellPack[];
  hardwareColors: HardwareColor[];
  defaultPack: ShellPack;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Normalize the Yamaha JSON's two finish formats into a flat FinishDef[]. */
function normalizeFinishes(raw: unknown): FinishDef[] {
  if (!Array.isArray(raw)) return [];
  const out: FinishDef[] = [];
  for (const item of raw) {
    if ("options" in item && Array.isArray(item.options)) {
      // PHX nested format: { outerPly, options: FinishDef[] }
      out.push(...(item.options as FinishDef[]));
    } else if ("id" in item) {
      // Standard flat format
      out.push(item as FinishDef);
    }
  }
  return out;
}

function normalizeHardwareColors(raw: unknown): HardwareColor[] {
  if (Array.isArray(raw)) return raw as HardwareColor[];
  if (typeof raw === "string") return [raw as HardwareColor];
  return ["chrome"];
}

function getMaterial(sc: Record<string, unknown>): string {
  if (typeof sc.material === "string") return sc.material;
  if (sc.toms_snare && typeof (sc.toms_snare as Record<string, unknown>).material === "string") {
    return (sc.toms_snare as Record<string, unknown>).material as string;
  }
  return "Maple";
}

function getPlies(sc: Record<string, unknown>): number | null {
  if (typeof sc.plies === "number") return sc.plies;
  if (sc.toms_snare && typeof (sc.toms_snare as Record<string, unknown>).plies === "number") {
    return (sc.toms_snare as Record<string, unknown>).plies as number;
  }
  return null;
}

// ── Build YAMAHA_SERIES ───────────────────────────────────────────────────────

type AnyRecord = Record<string, unknown>;
const raw = rawDb as { shellSeries: AnyRecord[] };

export const YAMAHA_SERIES: YamahaSeries[] = raw.shellSeries.map(
  (s: AnyRecord): YamahaSeries => {
    const finishes = normalizeFinishes(s.finishes);
    const rawPacks = Array.isArray(s.shellPacks) ? (s.shellPacks as AnyRecord[]) : [];
    const shellPacks: ShellPack[] = rawPacks.map((p: AnyRecord): ShellPack => {
      const sizes = p.sizes as AnyRecord;
      return {
        sku: String(p.sku ?? ""),
        config: String(p.config ?? ""),
        sizes: {
          bassDrum: (sizes.bassDrum as DrumSize[] | undefined) ?? [],
          toms: (sizes.toms as DrumSize[] | undefined) ?? [],
          floorToms: (sizes.floorToms as DrumSize[] | undefined) ?? [],
          snare: (sizes.snare as DrumSize[] | undefined) ?? [],
        },
        msrp: Number(p.msrp ?? 0),
      };
    });

    // Prefer 5pc pack as default; fall back to first
    const defaultPack =
      shellPacks.find((p) => p.config.startsWith("5pc")) ?? shellPacks[0];

    return {
      id: String(s.id ?? ""),
      name: String(s.name ?? ""),
      tier: (s.tier as YamahaSeries["tier"]) ?? "entry",
      target: String(s.target ?? ""),
      madeIn: String(s.madeIn ?? ""),
      material: getMaterial((s.shellConstruction as AnyRecord | undefined) ?? {}),
      plies: getPlies((s.shellConstruction as AnyRecord | undefined) ?? {}),
      toneProfile: String(s.toneProfile ?? ""),
      notes: String(s.notes ?? ""),
      finishes,
      shellPacks,
      hardwareColors: normalizeHardwareColors((s.hardware as AnyRecord | undefined)?.color),
      defaultPack,
    };
  }
);

/** Quick lookup by series id */
export function getYamahaSeries(id: string): YamahaSeries | undefined {
  return YAMAHA_SERIES.find((s) => s.id === id);
}

/** Default starting state for the configurator */
export const DEFAULT_SERIES_ID = "recording_custom";

export function getDefaultConfig() {
  const series = getYamahaSeries(DEFAULT_SERIES_ID) ?? YAMAHA_SERIES[0];
  return {
    seriesId: series.id,
    pack: series.defaultPack,
    finish: series.finishes[0],
    hardwareColor: series.hardwareColors[0] as HardwareColor,
  };
}
