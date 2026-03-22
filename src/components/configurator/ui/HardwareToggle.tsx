"use client";

import type { HardwareColor } from "@/lib/yamaha-config-data";

interface Props {
  available: HardwareColor[];
  selected: HardwareColor;
  onSelect: (c: HardwareColor) => void;
}

const META: Record<HardwareColor, { label: string; dot: string }> = {
  chrome: { label: "Chrome", dot: "#BABABA" },
  gold:   { label: "Gold",   dot: "#C9922A" },
  black:  { label: "Black",  dot: "#2E2E2E" },
};

export function HardwareToggle({ available, selected, onSelect }: Props) {
  if (available.length <= 1) return null;

  return (
    <div className="flex gap-2">
      {available.map((c) => {
        const { label, dot } = META[c];
        const active = c === selected;
        return (
          <button
            key={c}
            onClick={() => onSelect(c)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-wider border transition-all
              ${active
                ? "border-gold text-gold bg-gold/8"
                : "border-[#222] text-text-muted hover:border-[#333] hover:text-text-secondary"}
            `}
          >
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: dot, border: "1px solid rgba(255,255,255,0.1)" }}
            />
            {label}
          </button>
        );
      })}
    </div>
  );
}
