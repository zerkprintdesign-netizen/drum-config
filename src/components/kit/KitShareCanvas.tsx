"use client";

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Rect, Group, Text } from "react-konva";
import type { KitItem } from "@/types";
import { DrumIcon, iconType } from "@/components/canvas/DrumIcon";

const CANVAS_W = 1200;
const CANVAS_H = 800;
const RUG_PAD = 80;

function ReadOnlyItem({ item }: { item: KitItem }) {
  const type = iconType(item.product.category?.slug ?? "");
  const label = `${item.product.brand?.name ?? ""} ${item.product.name}`.trim();
  const displayLabel = label.length > 22 ? label.slice(0, 20) + "…" : label;

  return (
    <Group x={item.canvas_x} y={item.canvas_y} rotation={item.canvas_rotation}>
      <DrumIcon type={type} x={0} y={0} selected={false} />
      <Text
        text={displayLabel}
        x={-60}
        y={60}
        width={120}
        align="center"
        fontSize={9}
        fill="#4a4540"
        fontFamily="Inter, sans-serif"
      />
    </Group>
  );
}

export function KitShareCanvas({ items }: { items: KitItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [dims, setDims] = useState({ w: CANVAS_W, h: CANVAS_H });

  useEffect(() => {
    function measure() {
      if (!containerRef.current) return;
      const { clientWidth: w, clientHeight: h } = containerRef.current;
      setScale(Math.min(w / CANVAS_W, h / CANVAS_H, 1));
      setDims({ w, h });
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden">
      <Stage
        width={dims.w}
        height={dims.h}
        scaleX={scale}
        scaleY={scale}
        offsetX={(CANVAS_W - dims.w / scale) / -2}
        offsetY={(CANVAS_H - dims.h / scale) / -2}
      >
        <Layer>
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
          {items.map((item) => (
            <ReadOnlyItem key={item.id} item={item} />
          ))}
        </Layer>
      </Stage>
    </div>
  );
}
