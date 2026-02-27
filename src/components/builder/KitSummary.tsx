"use client";

import { useMemo } from "react";
import { useKit } from "@/hooks/useKit";
import type { KitItem } from "@/types";

const CATEGORY_ORDER = ["drum", "cymbal", "hardware", "latin"];
const CATEGORY_LABELS: Record<string, string> = {
  drum: "Drums",
  cymbal: "Cymbals",
  hardware: "Hardware",
  latin: "Latin & Auxiliary",
};

export function KitSummary() {
  const { kit, removeItem, updateItemQuantity, updateItemSize, updateItemFinish, updateItemNotes, selectedItemId, selectItem } =
    useKit();

  const grouped = useMemo(() => {
    const groups: Record<string, KitItem[]> = {};
    for (const item of kit.items) {
      const type = item.product.category?.type ?? "hardware";
      if (!groups[type]) groups[type] = [];
      groups[type].push(item);
    }
    return groups;
  }, [kit.items]);

  const totalGbp = useMemo(
    () =>
      kit.items.reduce(
        (sum, i) => sum + (i.product.msrp_gbp ?? 0) * i.quantity,
        0
      ),
    [kit.items]
  );

  const totalItems = kit.items.reduce((sum, i) => sum + i.quantity, 0);

  if (kit.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 p-6 text-center">
        <p className="text-text-muted text-xs leading-relaxed">
          Your kit is empty.
          <br />
          Browse products and click <span className="text-gold">+ Add to Kit</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-3 py-2.5 border-b border-[#1a1a1a] flex-shrink-0">
        <p className="text-[10px] tracking-widest uppercase text-text-muted">
          Kit Contents
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-4">
        {CATEGORY_ORDER.map((type) => {
          const items = grouped[type];
          if (!items?.length) return null;
          return (
            <div key={type}>
              <p className="text-[9px] tracking-widest uppercase text-text-muted px-1 mb-1.5">
                {CATEGORY_LABELS[type]}
              </p>
              <div className="space-y-1">
                {items.map((item) => (
                  <KitItemRow
                    key={item.id}
                    item={item}
                    isSelected={selectedItemId === item.id}
                    onSelect={() => selectItem(item.id)}
                    onRemove={() => removeItem(item.id)}
                    onQuantityChange={(q) => updateItemQuantity(item.id, q)}
                    onSizeChange={(s) => updateItemSize(item.id, typeof s === "string" ? null : s)}
                    onFinishChange={(f) => updateItemFinish(item.id, f)}
                    onNotesChange={(n) => updateItemNotes(item.id, n)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Totals footer */}
      <div className="flex-shrink-0 border-t border-[#1a1a1a] p-3 space-y-2">
        <div className="flex justify-between text-xs text-text-secondary">
          <span>{totalItems} item{totalItems !== 1 ? "s" : ""}</span>
          {totalGbp > 0 && (
            <span className="text-gold font-medium">~£{totalGbp.toLocaleString()}</span>
          )}
        </div>
        {totalGbp > 0 && (
          <p className="text-[9px] text-text-muted leading-relaxed">
            Approximate MSRP. Prices may vary by retailer.
          </p>
        )}
      </div>
    </div>
  );
}

interface KitItemRowProps {
  item: KitItem;
  isSelected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onQuantityChange: (q: number) => void;
  onSizeChange: (s: string) => void;
  onFinishChange: (f: string) => void;
  onNotesChange: (n: string) => void;
}

function KitItemRow({
  item,
  isSelected,
  onSelect,
  onRemove,
  onQuantityChange,
  onSizeChange,
  onFinishChange,
  onNotesChange,
}: KitItemRowProps) {
  const { product } = item;

  return (
    <div
      onClick={onSelect}
      className={`p-2.5 border cursor-pointer transition-colors ${
        isSelected
          ? "border-gold/50 bg-gold/5"
          : "border-[#1a1a1a] bg-surface-2 hover:border-[#2a2a2a]"
      }`}
    >
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-[9px] text-text-muted uppercase tracking-wider">
            {product.brand?.name}
          </p>
          <p className="text-[11px] text-text-primary leading-snug font-medium">
            {product.name}
          </p>

          {/* Size selector */}
          {product.sizes.length > 0 && (
            <div className="mt-1.5">
              <select
                value={item.selected_size?.label ?? ""}
                onChange={(e) => onSizeChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-surface-3 text-text-secondary text-[10px] px-1.5 py-0.5 border border-[#2a2a2a] outline-none"
              >
                {product.sizes.map((s) => (
                  <option key={s.label ?? s.diameter} value={s.label ?? s.diameter}>
                    {s.label ?? `${s.diameter}"`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Finish selector */}
          {product.finishes.length > 0 && (
            <div className="mt-1">
              <select
                value={item.selected_finish ?? ""}
                onChange={(e) => onFinishChange(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-surface-3 text-text-secondary text-[10px] px-1.5 py-0.5 border border-[#2a2a2a] outline-none"
              >
                {product.finishes.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Notes */}
          <input
            type="text"
            placeholder="Notes..."
            value={item.notes}
            onChange={(e) => onNotesChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="mt-1 w-full bg-transparent text-[10px] text-text-muted placeholder:text-text-muted/50 border-b border-transparent hover:border-[#2a2a2a] focus:border-gold outline-none py-0.5 transition-colors"
          />
        </div>

        {/* Quantity + remove */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="text-text-muted hover:text-red-400 transition-colors text-xs"
            aria-label="Remove item"
          >
            ✕
          </button>
          <div className="flex items-center gap-1 mt-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuantityChange(item.quantity - 1);
              }}
              className="w-5 h-5 border border-[#2a2a2a] text-text-muted hover:text-gold hover:border-gold text-xs flex items-center justify-center transition-colors"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="text-[11px] text-text-primary w-4 text-center">
              {item.quantity}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onQuantityChange(item.quantity + 1);
              }}
              className="w-5 h-5 border border-[#2a2a2a] text-text-muted hover:text-gold hover:border-gold text-xs flex items-center justify-center transition-colors"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
