import type { KitItem } from "@/types";

// ─── Canvas constants ─────────────────────────────────────────────────────────
export const CANVAS_W = 1200;
export const CANVAS_H = 800;

// ─── Category classification ──────────────────────────────────────────────────

type Role =
  | "kick"
  | "snare"
  | "hihat"
  | "rack-tom"
  | "floor-tom"
  | "ride"
  | "crash"
  | "splash"
  | "china"
  | "pedal"
  | "throne"
  | "stand"
  | "conga"
  | "cajon"
  | "other";

function roleOf(slug: string): Role {
  if (slug.includes("kick")) return "kick";
  if (slug.includes("snare")) return "snare";
  if (slug.includes("hi-hat") || slug.includes("hihat")) return "hihat";
  if (slug.includes("tom-floor") || slug.includes("floor")) return "floor-tom";
  if (slug.includes("tom") || slug.includes("rack")) return "rack-tom";
  if (slug.includes("ride")) return "ride";
  if (slug.includes("crash")) return "crash";
  if (slug.includes("splash")) return "splash";
  if (slug.includes("china")) return "china";
  if (slug.includes("pedal")) return "pedal";
  if (slug.includes("throne")) return "throne";
  if (slug.includes("stand")) return "stand";
  if (slug.includes("conga") || slug.includes("bongo")) return "conga";
  if (slug.includes("cajon")) return "cajon";
  return "other";
}

// ─── Default positions for a standard 5-piece layout ─────────────────────────
// Canvas is 1200 × 800. Centre of kit is around (600, 440).
// Overhead view: top of canvas = front of stage, bottom = rear.

const CX = CANVAS_W / 2;   // horizontal centre
const CY = 460;              // vertical centre of the kit

const BASE_POSITIONS: Record<Role, (index: number) => { x: number; y: number }> = {
  kick:      () => ({ x: CX, y: CY }),
  pedal:     () => ({ x: CX, y: CY + 90 }),
  throne:    () => ({ x: CX, y: CY + 200 }),
  snare:     () => ({ x: CX - 155, y: CY + 60 }),
  hihat:     () => ({ x: CX - 230, y: CY + 20 }),
  "floor-tom": (i) => ({ x: CX + 190 + i * 80, y: CY + 20 }),
  "rack-tom": (i) => ({ x: CX - 65 + i * 100, y: CY - 80 }),
  ride:      (i) => ({ x: CX + 280, y: CY - 80 + i * 60 }),
  crash:     (i) => ({ x: CX - 220 + i * 120, y: CY - 120 }),
  splash:    (i) => ({ x: CX + 140 + i * 70, y: CY - 150 }),
  china:     (i) => ({ x: CX - 320 + i * 60, y: CY - 160 }),
  stand:     (i) => ({ x: CX - 280 + i * 90, y: CY + 100 }),
  conga:     (i) => ({ x: CX + 320, y: CY + i * 80 }),
  cajon:     (i) => ({ x: CX + 360, y: CY + 80 + i * 80 }),
  other:     (i) => ({ x: 120 + i * 90, y: CY - 200 }),
};

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Compute a sensible default canvas position for a newly added item.
 * `existingItems` is used to determine index (e.g. 2nd crash goes to the right of 1st).
 */
export function defaultPosition(
  item: KitItem,
  existingItems: KitItem[]
): { x: number; y: number } {
  const slug = item.product.category?.slug ?? "";
  const role = roleOf(slug);

  // Count how many items with the same role already exist
  const sameRoleCount = existingItems.filter(
    (i) => roleOf(i.product.category?.slug ?? "") === role
  ).length;

  return BASE_POSITIONS[role](sameRoleCount);
}

/**
 * Auto-layout: assign standard positions to ALL items in the kit.
 * Returns a map of item id → { x, y }.
 */
export function computeAutoLayout(
  items: KitItem[]
): Map<string, { x: number; y: number }> {
  const counters = new Map<Role, number>();
  const positions = new Map<string, { x: number; y: number }>();

  // Define the priority render order so kick and main drums go first
  const order: Role[] = [
    "kick", "pedal", "throne",
    "snare", "hihat",
    "rack-tom", "floor-tom",
    "crash", "ride", "splash", "china",
    "stand", "conga", "cajon", "other",
  ];

  const sorted = [...items].sort((a, b) => {
    const ra = roleOf(a.product.category?.slug ?? "");
    const rb = roleOf(b.product.category?.slug ?? "");
    return order.indexOf(ra) - order.indexOf(rb);
  });

  for (const item of sorted) {
    const role = roleOf(item.product.category?.slug ?? "");
    const idx = counters.get(role) ?? 0;
    counters.set(role, idx + 1);
    positions.set(item.id, BASE_POSITIONS[role](idx));
  }

  return positions;
}
