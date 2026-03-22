"use client";

import { useRouter } from "next/navigation";
import type { YamahaSeries, FinishDef, HardwareColor, ShellPack } from "@/lib/yamaha-config-data";

interface Props {
  series: YamahaSeries;
  pack: ShellPack;
  finish: FinishDef;
  hardwareColor: HardwareColor;
  onAddToBuilder: () => void;
}

interface PieceRow {
  label: string;
  size: string;
}

function buildPieceRows(pack: ShellPack): PieceRow[] {
  const rows: PieceRow[] = [];
  const fmt = (d: number, h: number) => `${d}"×${h}"`;

  if (pack.sizes.bassDrum[0]) {
    rows.push({ label: "Kick", size: fmt(pack.sizes.bassDrum[0].d, pack.sizes.bassDrum[0].h) });
  }
  pack.sizes.toms.forEach((t, i) => {
    rows.push({ label: `Tom ${i + 1}`, size: fmt(t.d, t.h) });
  });
  pack.sizes.floorToms.forEach((t, i) => {
    rows.push({ label: `Floor Tom${pack.sizes.floorToms.length > 1 ? ` ${i + 1}` : ""}`, size: fmt(t.d, t.h) });
  });
  if (pack.sizes.snare[0]) {
    rows.push({ label: "Snare", size: fmt(pack.sizes.snare[0].d, pack.sizes.snare[0].h) });
  }
  return rows;
}

export function ConfigSummary({ series, pack, finish, hardwareColor, onAddToBuilder }: Props) {
  const router = useRouter();
  const pieces = buildPieceRows(pack);

  return (
    <div className="h-full flex flex-col gap-5">
      {/* Kit spec */}
      <div>
        <p className="text-[9px] uppercase tracking-widest text-text-muted mb-2">Configuration</p>
        <div className="space-y-1">
          {pieces.map((p) => (
            <div key={p.label} className="flex items-baseline justify-between text-xs">
              <span className="text-text-muted">{p.label}</span>
              <span className="text-text-primary font-medium tabular-nums">{p.size}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#1a1a1a]" />

      {/* Finish + hardware */}
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-text-muted">Finish</span>
          <span className="text-text-primary">{finish.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Hardware</span>
          <span className="text-text-primary capitalize">{hardwareColor}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Material</span>
          <span className="text-text-primary">{series.material}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-text-muted">Made in</span>
          <span className="text-text-primary">{series.madeIn.split("(")[0].trim()}</span>
        </div>
      </div>

      <div className="border-t border-[#1a1a1a]" />

      {/* Price */}
      {pack.msrp > 0 && (
        <div>
          <p className="text-[9px] uppercase tracking-widest text-text-muted mb-1">Est. Price</p>
          <p className="text-xl font-light text-text-primary">
            ${pack.msrp.toLocaleString()}
            <span className="text-[10px] text-text-muted ml-1">USD MSRP</span>
          </p>
          <p className="text-[9px] text-text-muted mt-0.5">Shell pack only · prices vary by retailer</p>
        </div>
      )}

      <div className="flex-1" />

      {/* CTA */}
      <div className="space-y-2">
        <button
          onClick={onAddToBuilder}
          className="w-full bg-gold text-[#0a0a0a] text-xs font-bold uppercase tracking-widest py-3 hover:bg-gold-light transition-colors"
        >
          Add to Builder
        </button>
        <button
          onClick={() => router.push("/builder")}
          className="w-full border border-[#222] text-text-muted text-xs uppercase tracking-wider py-2.5 hover:border-[#444] hover:text-text-secondary transition-colors"
        >
          Open Stage Builder
        </button>
      </div>

      {/* Tone profile */}
      {series.toneProfile && (
        <div className="border-t border-[#1a1a1a] pt-3">
          <p className="text-[9px] uppercase tracking-widest text-text-muted mb-1.5">Tone Profile</p>
          <p className="text-[10px] text-text-secondary leading-relaxed">{series.toneProfile}</p>
        </div>
      )}
    </div>
  );
}
