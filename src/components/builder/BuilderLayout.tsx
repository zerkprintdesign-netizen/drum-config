"use client";

import { useState } from "react";
import { useKit } from "@/hooks/useKit";
import { ProductBrowser } from "./ProductBrowser";
import { KitCanvas } from "../canvas/KitCanvas";
import { KitSummary } from "./KitSummary";
import { BuilderHeader } from "./BuilderHeader";

export function BuilderLayout() {
  const { kit, setTitle } = useKit();
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  return (
    <div className="flex flex-col h-screen bg-surface-0 overflow-hidden">
      <BuilderHeader
        title={kit.title}
        onTitleChange={setTitle}
        itemCount={kit.items.length}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left panel — Product Browser */}
        <aside
          className={`
            flex-shrink-0 border-r border-[#1a1a1a] bg-surface-1 flex flex-col
            transition-all duration-200
            ${leftOpen ? "w-[300px]" : "w-0 overflow-hidden"}
          `}
        >
          <ProductBrowser />
        </aside>

        {/* Toggle: left panel */}
        <button
          onClick={() => setLeftOpen((o) => !o)}
          className="absolute left-[300px] top-1/2 -translate-y-1/2 z-10 w-4 h-8 bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center text-text-muted hover:text-text-primary transition-colors text-xs"
          style={{ left: leftOpen ? 300 : 0 }}
          aria-label={leftOpen ? "Collapse product browser" : "Expand product browser"}
        >
          {leftOpen ? "‹" : "›"}
        </button>

        {/* Centre — Canvas */}
        <main className="flex-1 overflow-hidden">
          <KitCanvas />
        </main>

        {/* Right panel — Kit Summary */}
        <aside
          className={`
            flex-shrink-0 border-l border-[#1a1a1a] bg-surface-1 flex flex-col
            transition-all duration-200
            ${rightOpen ? "w-[280px]" : "w-0 overflow-hidden"}
          `}
        >
          <KitSummary />
        </aside>
      </div>
    </div>
  );
}
