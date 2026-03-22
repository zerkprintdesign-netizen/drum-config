"use client";

import type { YamahaSeries } from "@/lib/yamaha-config-data";

interface Props {
  series: YamahaSeries[];
  selectedId: string;
  onSelect: (id: string) => void;
}

const TIER_LABEL: Record<string, string> = {
  entry:        "Entry",
  intermediate: "Intermediate",
  professional: "Professional",
  high_end:     "High-End",
  flagship:     "Flagship",
};

const TIER_COLOR: Record<string, string> = {
  entry:        "text-text-muted",
  intermediate: "text-sky-400/70",
  professional: "text-emerald-400/70",
  high_end:     "text-violet-400/70",
  flagship:     "text-gold",
};

function priceLabel(s: YamahaSeries): string {
  if (!s.shellPacks.length) return "";
  const prices = s.shellPacks.map((p) => p.msrp).filter(Boolean);
  if (!prices.length) return "";
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return lo === hi ? `$${lo.toLocaleString()}` : `$${lo.toLocaleString()} – $${hi.toLocaleString()}`;
}

export function SeriesSelector({ series, selectedId, onSelect }: Props) {
  return (
    <div className="space-y-1.5">
      {series.map((s) => {
        const active = s.id === selectedId;
        return (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`
              w-full text-left px-3 py-2.5 border transition-all duration-150
              ${active
                ? "border-gold bg-gold/8 text-text-primary"
                : "border-[#1e1e1e] bg-surface-2 text-text-secondary hover:border-[#333] hover:bg-surface-3"}
            `}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[9px] uppercase tracking-widest font-medium ${TIER_COLOR[s.tier]}`}>
                {TIER_LABEL[s.tier]}
              </span>
              {s.madeIn.startsWith("Japan") && (
                <span className="text-[8px] text-text-muted tracking-wide">Made in Japan</span>
              )}
            </div>
            <p className={`text-xs font-semibold mt-0.5 ${active ? "text-gold" : "text-text-primary"}`}>
              {s.name}
            </p>
            <p className="text-[10px] text-text-muted mt-0.5 leading-snug">
              {s.material}{s.plies ? `, ${s.plies}-ply` : ""}
            </p>
            {priceLabel(s) && (
              <p className="text-[10px] text-text-secondary mt-1">{priceLabel(s)}</p>
            )}
          </button>
        );
      })}
    </div>
  );
}
