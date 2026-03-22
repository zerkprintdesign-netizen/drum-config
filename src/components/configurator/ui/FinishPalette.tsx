"use client";

import type { FinishDef } from "@/lib/yamaha-config-data";

interface Props {
  finishes: FinishDef[];
  selected: FinishDef;
  onSelect: (f: FinishDef) => void;
}

/** A subtle shimmer hint for sparkle finishes */
function sparkleGradient(hex: string): string {
  return `radial-gradient(circle at 35% 35%, ${hex}ff 0%, ${hex}cc 50%, ${hex}88 100%)`;
}

export function FinishPalette({ finishes, selected, onSelect }: Props) {
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {finishes.map((f) => {
          const active = f.id === selected.id;
          const bg =
            f.type === "sparkle"
              ? sparkleGradient(f.hex)
              : f.type === "natural_uzukuri"
              ? `linear-gradient(135deg, ${f.hex} 0%, ${f.hex}bb 100%)`
              : undefined;

          return (
            <button
              key={f.id}
              onClick={() => onSelect(f)}
              title={f.name}
              className={`
                relative w-8 h-8 rounded-full transition-all duration-150 flex-shrink-0
                ${active ? "ring-2 ring-gold ring-offset-1 ring-offset-surface-0 scale-110" : "hover:scale-105"}
              `}
              style={{
                backgroundColor: bg ? undefined : f.hex,
                background: bg,
                border: f.hex.toLowerCase() === "#f2f0ec" || f.hex.toLowerCase() === "#f0ede8" || f.hex.toLowerCase() === "#eeeae4"
                  ? "1px solid #333"
                  : undefined,
              }}
            >
              {active && (
                <span className="absolute inset-0 rounded-full ring-1 ring-white/20 pointer-events-none" />
              )}
            </button>
          );
        })}
      </div>

      {/* Selected finish name */}
      <p className="mt-2.5 text-xs text-text-secondary">
        <span className="text-text-primary font-medium">{selected.name}</span>
        <span className="text-text-muted ml-1.5 capitalize">
          {selected.type.replace(/_/g, " ")}
        </span>
      </p>
    </div>
  );
}
