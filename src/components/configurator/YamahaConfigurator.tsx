"use client";

import { useReducer, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  YAMAHA_SERIES,
  getYamahaSeries,
  getDefaultConfig,
  type FinishDef,
  type HardwareColor,
  type ShellPack,
} from "@/lib/yamaha-config-data";
import { useKit } from "@/hooks/useKit";
import { PRODUCTS_WITH_RELATIONS } from "@/lib/mock-data";

import { SeriesSelector } from "./ui/SeriesSelector";
import { FinishPalette } from "./ui/FinishPalette";
import { HardwareToggle } from "./ui/HardwareToggle";
import { ConfigSummary } from "./ui/ConfigSummary";

// Load the 3D canvas client-only — Three.js cannot run on the server
const KitScene = dynamic(
  () => import("./three/KitScene").then((m) => m.KitScene),
  { ssr: false, loading: () => <SceneLoader /> }
);

// ── State ─────────────────────────────────────────────────────────────────────

interface ConfigState {
  seriesId: string;
  pack: ShellPack;
  finish: FinishDef;
  hardwareColor: HardwareColor;
}

type Action =
  | { type: "SET_SERIES"; id: string }
  | { type: "SET_FINISH"; finish: FinishDef }
  | { type: "SET_HARDWARE"; color: HardwareColor }
  | { type: "SET_PACK"; pack: ShellPack };

function reducer(state: ConfigState, action: Action): ConfigState {
  switch (action.type) {
    case "SET_SERIES": {
      const series = getYamahaSeries(action.id);
      if (!series) return state;
      return {
        seriesId: series.id,
        pack: series.defaultPack,
        finish: series.finishes[0],
        hardwareColor: series.hardwareColors[0],
      };
    }
    case "SET_FINISH":
      return { ...state, finish: action.finish };
    case "SET_HARDWARE":
      return { ...state, hardwareColor: action.color };
    case "SET_PACK":
      return { ...state, pack: action.pack };
    default:
      return state;
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function YamahaConfigurator() {
  const router = useRouter();
  const { addItem } = useKit();
  const defaults = getDefaultConfig();

  const [config, dispatch] = useReducer(reducer, {
    seriesId: defaults.seriesId,
    pack: defaults.pack,
    finish: defaults.finish,
    hardwareColor: defaults.hardwareColor,
  });

  const currentSeries = getYamahaSeries(config.seriesId)!;

  const handleAddToBuilder = useCallback(() => {
    // Find products matching this series + each piece type and add them to the kit
    const yamahaProducts = PRODUCTS_WITH_RELATIONS.filter(
      (p) => p.brand?.slug === "yamaha"
    );

    const { bassDrum, toms, floorToms } = config.pack.sizes;

    const pieces = [
      { catSlug: "c-kick",  sizes: bassDrum },
      ...toms.map((s) => ({ catSlug: "c-rack-tom", sizes: [s] })),
      ...floorToms.map((s) => ({ catSlug: "c-floor-tom", sizes: [s] })),
    ];

    let added = 0;
    for (const piece of pieces) {
      const product = yamahaProducts.find(
        (p) =>
          p.category_id === piece.catSlug &&
          p.name.toLowerCase().includes(currentSeries.name.toLowerCase().split(" ")[0].toLowerCase())
      );
      if (product && piece.sizes[0]) {
        addItem(product, {
          diameter: piece.sizes[0].d,
          depth: piece.sizes[0].h,
          label: `${piece.sizes[0].d}×${piece.sizes[0].h}`,
        });
        added++;
      }
    }

    // If no matching products found, add generic ones for the series
    if (added === 0) {
      const fallback = yamahaProducts.find((p) => p.brand_id === "b-yamaha");
      if (fallback) addItem(fallback);
    }

    router.push("/builder");
  }, [config, currentSeries, addItem, router]);

  return (
    <div className="flex h-screen flex-col bg-[#0d0d0d] overflow-hidden">
      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <header className="h-11 border-b border-[#1a1a1a] flex items-center px-4 gap-4 flex-shrink-0 bg-[#0f0f0f] z-10">
        <Link href="/" className="text-gold text-[10px] tracking-[0.3em] uppercase font-semibold">
          KitPlanner
        </Link>
        <span className="text-[#222]">|</span>
        <span className="text-text-muted text-[10px] tracking-widest uppercase">Yamaha Drum Configurator</span>
        <div className="flex-1" />
        <Link
          href="/builder"
          className="text-[10px] text-text-muted uppercase tracking-wider hover:text-gold transition-colors"
        >
          Stage Builder →
        </Link>
      </header>

      {/* ── Three-column body ─────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT — Series + Finish ────────────────────────────────────────── */}
        <aside className="w-[260px] flex-shrink-0 border-r border-[#1a1a1a] overflow-y-auto flex flex-col bg-[#0c0c0c]">
          <div className="p-4 space-y-5 flex-1">
            {/* Series */}
            <div>
              <p className="text-[9px] uppercase tracking-widest text-text-muted mb-2.5">
                Series
              </p>
              <SeriesSelector
                series={YAMAHA_SERIES}
                selectedId={config.seriesId}
                onSelect={(id) => dispatch({ type: "SET_SERIES", id })}
              />
            </div>

            {/* Finish */}
            <div>
              <p className="text-[9px] uppercase tracking-widest text-text-muted mb-2.5">
                Finish
              </p>
              <FinishPalette
                finishes={currentSeries.finishes}
                selected={config.finish}
                onSelect={(f) => dispatch({ type: "SET_FINISH", finish: f })}
              />
            </div>

            {/* Hardware colour (only shown if series has options) */}
            {currentSeries.hardwareColors.length > 1 && (
              <div>
                <p className="text-[9px] uppercase tracking-widest text-text-muted mb-2.5">
                  Hardware
                </p>
                <HardwareToggle
                  available={currentSeries.hardwareColors}
                  selected={config.hardwareColor}
                  onSelect={(c) => dispatch({ type: "SET_HARDWARE", color: c })}
                />
              </div>
            )}

            {/* Pack config */}
            {currentSeries.shellPacks.length > 1 && (
              <div>
                <p className="text-[9px] uppercase tracking-widest text-text-muted mb-2.5">
                  Kit Configuration
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {currentSeries.shellPacks.map((p) => (
                    <button
                      key={p.sku}
                      onClick={() => dispatch({ type: "SET_PACK", pack: p })}
                      className={`px-2.5 py-1 text-[10px] border transition-all ${
                        p.sku === config.pack.sku
                          ? "border-gold text-gold bg-gold/8"
                          : "border-[#222] text-text-muted hover:border-[#333]"
                      }`}
                    >
                      {p.config}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Series notes footer */}
          {currentSeries.notes && (
            <div className="border-t border-[#1a1a1a] p-4">
              <p className="text-[9px] text-text-muted leading-relaxed">{currentSeries.notes}</p>
            </div>
          )}
        </aside>

        {/* CENTER — 3D Canvas ─────────────────────────────────────────────── */}
        <main className="flex-1 relative overflow-hidden">
          <KitScene
            pack={config.pack}
            finish={config.finish}
            hardwareColor={config.hardwareColor}
            useModels={true}
          />

          {/* Drag hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[9px] text-text-muted tracking-widest uppercase pointer-events-none select-none opacity-50">
            Drag to rotate · Scroll to zoom
          </div>

          {/* Series name overlay */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center pointer-events-none">
            <p className="text-[9px] text-text-muted tracking-[0.3em] uppercase">Yamaha</p>
            <p className="text-sm text-text-primary font-light mt-0.5">{currentSeries.name}</p>
          </div>
        </main>

        {/* RIGHT — Summary + CTA ─────────────────────────────────────────── */}
        <aside className="w-[240px] flex-shrink-0 border-l border-[#1a1a1a] overflow-y-auto bg-[#0c0c0c] p-4">
          <ConfigSummary
            series={currentSeries}
            pack={config.pack}
            finish={config.finish}
            hardwareColor={config.hardwareColor}
            onAddToBuilder={handleAddToBuilder}
          />
        </aside>
      </div>
    </div>
  );
}

// ── Loading state ─────────────────────────────────────────────────────────────

function SceneLoader() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-[#0d0d0d]">
      <div className="w-8 h-8 border border-gold/30 border-t-gold animate-spin rounded-full" />
      <p className="text-[9px] tracking-[0.3em] uppercase text-text-muted">
        Loading drums…
      </p>
    </div>
  );
}
