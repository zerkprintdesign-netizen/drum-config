/**
 * react-pdf document — Kit Backline Sheet
 * Only ever imported dynamically (via export-pdf.ts), never SSR'd.
 */
import { Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { Kit, KitItem } from "@/types";

// ── Palette (print-friendly light background) ─────────────────────────────────
const GOLD = "#B8841E";
const INK = "#111111";
const MUTED = "#777777";
const LIGHT = "#EEEEEE";
const BORDER = "#DDDDDD";
const WHITE = "#FFFFFF";

// ── Styles ────────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  page: {
    backgroundColor: WHITE,
    paddingHorizontal: 40,
    paddingVertical: 36,
    fontFamily: "Helvetica",
    color: INK,
  },
  // Header
  header: { marginBottom: 20 },
  brandLine: {
    fontSize: 7,
    letterSpacing: 2,
    color: GOLD,
    textTransform: "uppercase",
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: INK,
    marginBottom: 4,
  },
  meta: { fontSize: 9, color: MUTED },
  divider: { borderBottomWidth: 1, borderBottomColor: BORDER, marginVertical: 14 },

  // Section
  sectionLabel: {
    fontSize: 7,
    letterSpacing: 2,
    color: MUTED,
    textTransform: "uppercase",
    marginBottom: 6,
    marginTop: 14,
  },

  // Table
  tableHead: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    paddingBottom: 4,
    marginBottom: 2,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F3F3",
  },
  tableRowAlt: {
    backgroundColor: "#F9F9F9",
  },
  headCell: { fontSize: 7, color: MUTED, fontFamily: "Helvetica-Bold" },
  cell: { fontSize: 8, color: INK },
  cellMuted: { fontSize: 8, color: MUTED },

  // Column widths
  colBrand:  { width: "14%" },
  colName:   { width: "34%" },
  colSize:   { width: "13%" },
  colFinish: { width: "20%" },
  colNotes:  { width: "14%" },
  colPrice:  { width: "5%", textAlign: "right" },

  // Total
  totalRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 12,
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },
  totalLabel: { fontSize: 8, color: MUTED },
  totalValue: { fontSize: 11, fontFamily: "Helvetica-Bold", color: INK },

  // Footer
  footer: {
    position: "absolute",
    bottom: 28,
    left: 40,
    right: 40,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 7, color: LIGHT },
});

// ── Helpers ───────────────────────────────────────────────────────────────────

type GroupType = "drum" | "cymbal" | "hardware" | "latin" | "electronics";

const GROUP_LABELS: Record<GroupType, string> = {
  drum: "Drums",
  cymbal: "Cymbals",
  hardware: "Hardware",
  latin: "Latin / Percussion",
  electronics: "Electronics",
};

const GROUP_ORDER: GroupType[] = ["drum", "cymbal", "hardware", "latin", "electronics"];

function groupItems(items: KitItem[]) {
  const map = new Map<GroupType, KitItem[]>();
  for (const item of items) {
    const type = (item.product.category?.type ?? "drum") as GroupType;
    if (!map.has(type)) map.set(type, []);
    map.get(type)!.push(item);
  }
  return GROUP_ORDER.filter((t) => map.has(t)).map((t) => ({
    label: GROUP_LABELS[t],
    items: map.get(t)!,
  }));
}

function totalMsrp(items: KitItem[]) {
  return items.reduce((sum, i) => sum + (i.product.msrp_usd ?? 0) * i.quantity, 0);
}

function formatDate(iso: string | null): string {
  if (!iso) return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  try {
    return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
}

// ── Row component ─────────────────────────────────────────────────────────────

function ItemRow({ item, index }: { item: KitItem; index: number }) {
  const isAlt = index % 2 === 1;
  const sizeLabel = item.selected_size?.label ?? "—";
  const finish = item.selected_finish ?? "—";
  const price = item.product.msrp_usd
    ? `$${(item.product.msrp_usd * item.quantity).toLocaleString()}`
    : "—";

  return (
    <View style={[s.tableRow, isAlt ? s.tableRowAlt : {}]}>
      <Text style={[s.cell, s.colBrand]}>{item.product.brand?.name ?? ""}</Text>
      <Text style={[s.cell, s.colName]}>
        {item.product.name}
        {item.quantity > 1 ? ` ×${item.quantity}` : ""}
      </Text>
      <Text style={[s.cellMuted, s.colSize]}>{sizeLabel}</Text>
      <Text style={[s.cellMuted, s.colFinish]}>{finish}</Text>
      <Text style={[s.cellMuted, s.colNotes]}>{item.notes ?? ""}</Text>
      <Text style={[s.cellMuted, s.colPrice]}>{price}</Text>
    </View>
  );
}

// ── Document ──────────────────────────────────────────────────────────────────

export function KitPDFDocument({ kit }: { kit: Kit }) {
  const groups = groupItems(kit.items);
  const total = totalMsrp(kit.items);
  const date = formatDate(kit.updated_at);

  return (
    <Document
      title={kit.title}
      author="KitPlanner"
      subject="Drum Kit Backline Sheet"
    >
      <Page size="A4" style={s.page}>
        {/* ── Header ── */}
        <View style={s.header}>
          <Text style={s.brandLine}>KitPlanner · Backline Sheet</Text>
          <Text style={s.title}>{kit.title}</Text>
          <View style={{ flexDirection: "row", gap: 16 }}>
            {kit.drummer_name && (
              <Text style={s.meta}>Drummer: {kit.drummer_name}</Text>
            )}
            <Text style={s.meta}>{date}</Text>
            <Text style={s.meta}>{kit.items.length} items</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* ── Gear list ── */}
        {groups.map(({ label, items }) => (
          <View key={label}>
            <Text style={s.sectionLabel}>{label}</Text>

            {/* Table header */}
            <View style={s.tableHead}>
              <Text style={[s.headCell, s.colBrand]}>Brand</Text>
              <Text style={[s.headCell, s.colName]}>Model</Text>
              <Text style={[s.headCell, s.colSize]}>Size</Text>
              <Text style={[s.headCell, s.colFinish]}>Finish</Text>
              <Text style={[s.headCell, s.colNotes]}>Notes</Text>
              <Text style={[s.headCell, s.colPrice]}>MSRP</Text>
            </View>

            {items.map((item, i) => (
              <ItemRow key={item.id} item={item} index={i} />
            ))}
          </View>
        ))}

        {/* ── Total ── */}
        {total > 0 && (
          <View style={s.totalRow}>
            <Text style={s.totalLabel}>Estimated Total (MSRP USD)</Text>
            <Text style={s.totalValue}>~${total.toLocaleString()}</Text>
          </View>
        )}

        {/* ── Footer ── */}
        <View style={s.footer} fixed>
          <Text style={s.footerText}>Generated by KitPlanner</Text>
          <Text style={s.footerText}>Street prices vary. MSRP shown where available.</Text>
        </View>
      </Page>
    </Document>
  );
}
