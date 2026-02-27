"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Kit, KitItem } from "@/types";
import { useKit } from "@/hooks/useKit";

const KitShareCanvas = dynamic(
  () => import("@/components/kit/KitShareCanvas").then((m) => m.KitShareCanvas),
  { ssr: false }
);

// ── Gear list helpers ─────────────────────────────────────────────────────────

type GroupType = "drum" | "cymbal" | "hardware" | "latin" | "electronics";

const GROUP_LABELS: Record<GroupType, string> = {
  drum: "Drums",
  cymbal: "Cymbals",
  hardware: "Hardware",
  latin: "Latin / Percussion",
  electronics: "Electronics",
};

function groupItems(items: KitItem[]): Array<{ label: string; items: KitItem[] }> {
  const order: GroupType[] = ["drum", "cymbal", "hardware", "latin", "electronics"];
  const map = new Map<GroupType, KitItem[]>();
  for (const item of items) {
    const type = (item.product.category?.type ?? "drum") as GroupType;
    if (!map.has(type)) map.set(type, []);
    map.get(type)!.push(item);
  }
  return order
    .filter((t) => map.has(t))
    .map((t) => ({ label: GROUP_LABELS[t], items: map.get(t)! }));
}

function totalMsrp(items: KitItem[]): number {
  return items.reduce((sum, i) => sum + (i.product.msrp_usd ?? 0) * i.quantity, 0);
}

// ── Sub-components ────────────────────────────────────────────────────────────

function GearRow({ item }: { item: KitItem }) {
  const sizeParts: string[] = [];
  if (item.selected_size?.label) sizeParts.push(item.selected_size.label);
  if (item.selected_finish) sizeParts.push(item.selected_finish);
  const detail = sizeParts.join(" · ");

  return (
    <div className="flex items-start gap-3 py-2 border-b border-[#1a1a1a] last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-xs text-text-primary leading-tight">
          <span className="text-text-muted">{item.product.brand?.name} </span>
          {item.product.name}
          {item.quantity > 1 && (
            <span className="text-text-muted ml-1">×{item.quantity}</span>
          )}
        </p>
        {detail && (
          <p className="text-[10px] text-text-muted mt-0.5">{detail}</p>
        )}
        {item.notes && (
          <p className="text-[10px] text-gold/70 mt-0.5 italic">{item.notes}</p>
        )}
      </div>
      {item.product.msrp_usd && (
        <span className="text-[10px] text-text-muted shrink-0 tabular-nums">
          ${(item.product.msrp_usd * item.quantity).toLocaleString()}
        </span>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  slug: string;
}

export function KitShareView({ slug }: Props) {
  const router = useRouter();
  const { loadKit } = useKit();
  const [kit, setKit] = useState<Kit | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`kitplanner:kit:${slug}`);
      if (!raw) { setNotFound(true); return; }
      const parsed = JSON.parse(raw) as Kit;
      setKit(parsed);
    } catch {
      setNotFound(true);
    }
  }, [slug]);

  function handleOpenInBuilder() {
    if (!kit) return;
    loadKit(kit);
    router.push("/builder");
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-surface-0 flex flex-col items-center justify-center gap-4">
        <p className="text-text-muted text-sm">Kit not found — it may have been saved in a different browser.</p>
        <Link href="/builder" className="text-xs text-gold hover:underline">
          Build a new kit →
        </Link>
      </div>
    );
  }

  if (!kit) {
    return (
      <div className="min-h-screen bg-surface-0 flex items-center justify-center">
        <p className="text-text-muted text-xs">Loading kit…</p>
      </div>
    );
  }

  const groups = groupItems(kit.items);
  const total = totalMsrp(kit.items);

  return (
    <div className="min-h-screen bg-surface-0 flex flex-col">
      {/* ── Header ── */}
      <header className="h-12 border-b border-[#1a1a1a] flex items-center px-5 gap-4 shrink-0 bg-surface-1">
        <Link href="/" className="text-gold text-xs tracking-widest uppercase font-semibold">
          KitPlanner
        </Link>
        <span className="text-[#2a2a2a]">|</span>
        <span className="text-sm text-text-primary">{kit.title}</span>
        {kit.drummer_name && (
          <span className="text-xs text-text-muted">— {kit.drummer_name}</span>
        )}
        <div className="flex-1" />
        <span className="text-[10px] text-text-muted">
          {kit.items.length} item{kit.items.length !== 1 ? "s" : ""}
        </span>
        <button
          onClick={handleOpenInBuilder}
          className="flex items-center gap-1.5 px-3 py-1 text-xs border border-gold text-gold hover:bg-gold hover:text-surface-0 transition-colors"
        >
          Edit in Builder →
        </button>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 min-h-0 bg-surface-0">
          <KitShareCanvas items={kit.items} />
        </div>

        {/* Gear list */}
        <aside className="w-72 border-l border-[#1a1a1a] bg-surface-1 flex flex-col overflow-y-auto shrink-0">
          <div className="flex-1 p-4">
            {groups.map(({ label, items }) => (
              <div key={label} className="mb-5">
                <h3 className="text-[10px] uppercase tracking-widest text-text-muted mb-2">
                  {label}
                </h3>
                {items.map((item) => (
                  <GearRow key={item.id} item={item} />
                ))}
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="border-t border-[#1a1a1a] p-4 shrink-0">
            <div className="flex justify-between text-xs">
              <span className="text-text-muted">Est. Total (MSRP)</span>
              <span className="text-text-primary tabular-nums">
                {total > 0 ? `~$${total.toLocaleString()}` : "—"}
              </span>
            </div>
            <p className="text-[9px] text-text-muted mt-1">
              Street prices vary. Includes listed items only.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
