"use client";

import { useState } from "react";
import Link from "next/link";
import { useKit } from "@/hooks/useKit";
import { exportKitPdf } from "@/lib/export-pdf";

interface Props {
  title: string;
  onTitleChange: (title: string) => void;
  itemCount: number;
}

export function BuilderHeader({ title, onTitleChange, itemCount }: Props) {
  const { kit, saveKit, canUndo, canRedo, undo, redo } = useKit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(title);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  function handleBlur() {
    setEditing(false);
    onTitleChange(draft.trim() || "My Kit");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
    if (e.key === "Escape") {
      setDraft(title);
      setEditing(false);
    }
  }

  function handleSave() {
    const slug = saveKit();
    showToast(`Kit saved — slug: ${slug}`);
  }

  function handleShare() {
    const slug = saveKit();
    const url = `${window.location.origin}/kit/${slug}`;
    navigator.clipboard.writeText(url).then(
      () => showToast("Share link copied!"),
      () => showToast(`Share URL: ${url}`)
    );
  }

  return (
    <header className="h-12 border-b border-[#1a1a1a] flex items-center px-4 gap-4 flex-shrink-0 bg-surface-1 relative">
      {/* Logo */}
      <Link href="/" className="text-gold text-xs tracking-widest uppercase font-semibold">
        KitPlanner
      </Link>

      <span className="text-[#2a2a2a]">|</span>

      <Link
        href="/configure"
        className="text-[10px] text-text-muted uppercase tracking-widest hover:text-gold transition-colors"
      >
        3D Configurator
      </Link>

      <span className="text-[#2a2a2a]">|</span>

      {/* Editable title */}
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="bg-transparent border-b border-gold text-text-primary text-sm outline-none min-w-[120px]"
        />
      ) : (
        <button
          onClick={() => {
            setDraft(title);
            setEditing(true);
          }}
          className="text-sm text-text-primary hover:text-gold transition-colors"
          title="Click to rename kit"
        >
          {title}
        </button>
      )}

      <span className="text-xs text-text-muted ml-1">
        {itemCount > 0 && `· ${itemCount} item${itemCount !== 1 ? "s" : ""}`}
      </span>

      <div className="flex-1" />

      {/* Undo / Redo */}
      <div className="flex items-center gap-1">
        <button
          onClick={undo}
          disabled={!canUndo}
          className="w-7 h-7 flex items-center justify-center text-xs text-text-muted hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Undo (Ctrl+Z)"
        >
          ↩
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className="w-7 h-7 flex items-center justify-center text-xs text-text-muted hover:text-gold disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Redo (Ctrl+Y)"
        >
          ↪
        </button>
      </div>

      <span className="text-[#2a2a2a]">|</span>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <HeaderAction label="Save" icon="💾" onClick={handleSave} />
        <HeaderAction label="Share" icon="🔗" onClick={handleShare} />
        <HeaderAction
          label="Export PDF"
          icon="📄"
          onClick={() => {
            if (kit.items.length === 0) { showToast("Add items to your kit first"); return; }
            showToast("Generating PDF…");
            exportKitPdf(kit).catch(() => showToast("PDF generation failed"));
          }}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 bg-surface-1 border border-gold text-gold text-xs px-4 py-2 shadow-lg pointer-events-none whitespace-nowrap">
          {toast}
        </div>
      )}
    </header>
  );
}

function HeaderAction({
  label,
  icon,
  onClick,
}: {
  label: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1 text-xs text-text-secondary border border-[#2a2a2a] hover:border-gold hover:text-gold transition-colors"
    >
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  );
}
