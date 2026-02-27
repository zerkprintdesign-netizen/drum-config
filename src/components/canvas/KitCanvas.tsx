"use client";

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Rect, Group, Text } from "react-konva";
import type Konva from "konva";
import { useKit } from "@/hooks/useKit";
import type { KitItem } from "@/types";
import { DrumIcon, iconType } from "@/components/canvas/DrumIcon";

const CANVAS_W = 1200;
const CANVAS_H = 800;
const RUG_PAD = 80;

function CanvasItem({
  item,
  isSelected,
  onSelect,
  onDragEnd,
}: {
  item: KitItem;
  isSelected: boolean;
  onSelect: () => void;
  onDragEnd: (x: number, y: number) => void;
}) {
  const type = iconType(item.product.category?.slug ?? "");
  const label = `${item.product.brand?.name ?? ""} ${item.product.name}`.trim();
  const displayLabel = label.length > 22 ? label.slice(0, 20) + "…" : label;

  return (
    <Group
      x={item.canvas_x}
      y={item.canvas_y}
      draggable
      rotation={item.canvas_rotation}
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(e: Konva.KonvaEventObject<DragEvent>) => {
        onDragEnd(e.target.x(), e.target.y());
      }}
    >
      <DrumIcon type={type} x={0} y={0} selected={isSelected} />
      <Text
        text={displayLabel}
        x={-60}
        y={60}
        width={120}
        align="center"
        fontSize={9}
        fill={isSelected ? "#c9922a" : "#4a4540"}
        fontFamily="Inter, sans-serif"
      />
    </Group>
  );
}

export function KitCanvas() {
  const {
    kit, updateItemPosition, selectItem, selectedItemId,
    removeItem, autoLayout, undo, redo, canUndo, canRedo,
  } = useKit();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dims, setDims] = useState({ w: CANVAS_W, h: CANVAS_H });

  // Responsive scaling
  useEffect(() => {
    function measure() {
      if (!containerRef.current) return;
      const { clientWidth: w, clientHeight: h } = containerRef.current;
      const sx = w / CANVAS_W;
      const sy = h / CANVAS_H;
      setScale(Math.min(sx, sy, 1));
      setDims({ w, h });
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedItemId) removeItem(selectedItemId);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        if (canUndo) undo();
      }
      if ((e.metaKey || e.ctrlKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        if (canRedo) redo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedItemId, removeItem, undo, redo, canUndo, canRedo]);

  return (
    <div className="relative flex flex-col h-full bg-surface-0">
      {/* Toolbar */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-surface-1/90 backdrop-blur border border-[#2a2a2a] px-3 py-1.5">
        <button
          onClick={() => setScale((s) => Math.min(s + 0.1, 2))}
          className="text-xs text-text-muted hover:text-gold transition-colors px-1"
          title="Zoom in"
        >
          +
        </button>
        <span className="text-[10px] text-text-muted w-10 text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={() => setScale((s) => Math.max(s - 0.1, 0.3))}
          className="text-xs text-text-muted hover:text-gold transition-colors px-1"
          title="Zoom out"
        >
          −
        </button>
        <span className="text-[#2a2a2a] mx-1">|</span>
        <button
          onClick={autoLayout}
          className="text-[10px] text-text-muted hover:text-gold transition-colors"
          title="Reset to standard drum kit layout"
        >
          Auto Layout
        </button>
        <span className="text-[#2a2a2a] mx-1">|</span>
        {selectedItemId && (
          <button
            onClick={() => { removeItem(selectedItemId); }}
            className="text-[10px] text-red-400 hover:text-red-300 transition-colors"
            title="Delete selected (Del)"
          >
            Delete
          </button>
        )}
        <button
          onClick={() => selectItem(null)}
          className="text-[10px] text-text-muted hover:text-gold transition-colors"
          title="Deselect (Esc)"
        >
          Deselect
        </button>
      </div>

      {/* Stage */}
      <div ref={containerRef} className="flex-1 flex items-center justify-center overflow-hidden">
        {kit.items.length === 0 ? (
          <p className="text-text-muted text-xs text-center pointer-events-none">
            Add items from the browser to place them on the stage.
          </p>
        ) : null}

        <Stage
          width={dims.w}
          height={dims.h}
          scaleX={scale}
          scaleY={scale}
          offsetX={(CANVAS_W - dims.w / scale) / -2}
          offsetY={(CANVAS_H - dims.h / scale) / -2}
          onClick={(e: Konva.KonvaEventObject<MouseEvent>) => {
            if (e.target === e.target.getStage()) selectItem(null);
          }}
        >
          <Layer>
            {/* Drum rug background */}
            <Rect
              x={RUG_PAD}
              y={RUG_PAD}
              width={CANVAS_W - RUG_PAD * 2}
              height={CANVAS_H - RUG_PAD * 2}
              fill="#0f0e0c"
              stroke="#1f1e1c"
              strokeWidth={2}
              cornerRadius={12}
            />
            {/* Subtle rug texture lines */}
            {Array.from({ length: 8 }).map((_, i) => (
              <Rect
                key={i}
                x={RUG_PAD + 20 + i * 130}
                y={RUG_PAD + 20}
                width={90}
                height={CANVAS_H - RUG_PAD * 2 - 40}
                fill="transparent"
                stroke="#181714"
                strokeWidth={1}
              />
            ))}
          </Layer>

          <Layer>
            {kit.items.map((item) => (
              <CanvasItem
                key={item.id}
                item={item}
                isSelected={selectedItemId === item.id}
                onSelect={() => selectItem(item.id)}
                onDragEnd={(x, y) => updateItemPosition(item.id, x, y)}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
