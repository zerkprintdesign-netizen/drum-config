"use client";

import { Group, Circle, Ellipse, Line, Rect } from "react-konva";

/** Map a product category slug to an icon type */
export function iconType(slug: string): string {
  if (slug.includes("kick")) return "kick";
  if (slug.includes("snare")) return "snare";
  if (slug.includes("tom-floor") || slug.includes("floor")) return "floor-tom";
  if (slug.includes("tom") || slug.includes("rack")) return "rack-tom";
  if (slug.includes("hi-hat") || slug.includes("hihat")) return "hihat";
  if (slug.includes("ride")) return "ride";
  if (slug.includes("crash")) return "crash";
  if (slug.includes("splash")) return "splash";
  if (slug.includes("china")) return "china";
  if (slug.includes("pedal-double")) return "double-pedal";
  if (slug.includes("pedal")) return "pedal";
  if (slug.includes("throne")) return "throne";
  if (slug.includes("cymbal-stand") || slug.includes("hihat-stand")) return "stand";
  if (slug.includes("conga")) return "conga";
  if (slug.includes("cajon")) return "cajon";
  return "generic";
}

/** SVG-style overhead icons rendered as Konva shapes */
export function DrumIcon({
  type,
  x,
  y,
  selected,
}: {
  type: string;
  x: number;
  y: number;
  selected: boolean;
}) {
  const stroke = selected ? "#c9922a" : "#4a4540";
  const fill = selected ? "rgba(201,146,42,0.08)" : "rgba(26,26,26,0.6)";

  switch (type) {
    case "kick":
      return (
        <Group x={x} y={y}>
          <Circle radius={52} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Circle radius={30} fill="transparent" stroke={stroke} strokeWidth={0.8} />
        </Group>
      );
    case "snare":
      return (
        <Group x={x} y={y}>
          <Circle radius={36} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Circle radius={18} fill="transparent" stroke={stroke} strokeWidth={0.6} />
          {[-4, 0, 4].map((dy) => (
            <Line key={dy} points={[-36, 34 + dy, 36, 34 + dy]} stroke={stroke} strokeWidth={0.5} />
          ))}
        </Group>
      );
    case "rack-tom":
      return (
        <Group x={x} y={y}>
          <Circle radius={28} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Circle radius={12} fill="transparent" stroke={stroke} strokeWidth={0.6} />
        </Group>
      );
    case "floor-tom":
      return (
        <Group x={x} y={y}>
          <Circle radius={38} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Circle radius={18} fill="transparent" stroke={stroke} strokeWidth={0.6} />
          <Line points={[-28, 34, -32, 46]} stroke={stroke} strokeWidth={1.5} />
          <Line points={[0, 38, 0, 50]} stroke={stroke} strokeWidth={1.5} />
          <Line points={[28, 34, 32, 46]} stroke={stroke} strokeWidth={1.5} />
        </Group>
      );
    case "hihat":
      return (
        <Group x={x} y={y}>
          <Ellipse radiusX={28} radiusY={8} y={-6} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Ellipse radiusX={28} radiusY={8} y={6} fill={fill} stroke={stroke} strokeWidth={1} />
          <Line points={[0, 14, 0, 36]} stroke={stroke} strokeWidth={1} />
        </Group>
      );
    case "ride":
      return (
        <Group x={x} y={y}>
          <Ellipse radiusX={44} radiusY={12} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Circle radius={7} fill={fill} stroke={stroke} strokeWidth={0.8} />
        </Group>
      );
    case "crash":
      return (
        <Group x={x} y={y}>
          <Ellipse radiusX={34} radiusY={9} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
        </Group>
      );
    case "splash":
      return (
        <Group x={x} y={y}>
          <Ellipse radiusX={20} radiusY={5} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.2} />
        </Group>
      );
    case "china":
      return (
        <Group x={x} y={y}>
          <Ellipse radiusX={36} radiusY={10} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Line points={[-36, 0, -44, -8]} stroke={stroke} strokeWidth={1} />
          <Line points={[36, 0, 44, -8]} stroke={stroke} strokeWidth={1} />
        </Group>
      );
    case "pedal":
    case "double-pedal":
      return (
        <Group x={x} y={y}>
          <Rect x={-18} y={-28} width={36} height={56} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.2} />
          <Rect x={-16} y={12} width={32} height={14} fill="transparent" stroke={stroke} strokeWidth={0.8} />
          {type === "double-pedal" && (
            <Rect x={20} y={-28} width={36} height={56} fill={fill} stroke={stroke} strokeWidth={1.2} />
          )}
        </Group>
      );
    case "throne":
      return (
        <Group x={x} y={y}>
          <Circle radius={22} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.2} />
          <Circle radius={10} fill="transparent" stroke={stroke} strokeWidth={0.5} />
        </Group>
      );
    case "stand":
      return (
        <Group x={x} y={y}>
          <Line points={[-16, 0, 16, 0, 0, -28]} closed fill={fill} stroke={stroke} strokeWidth={1} />
          <Line points={[0, 0, 0, 20]} stroke={stroke} strokeWidth={1} />
        </Group>
      );
    case "conga":
      return (
        <Group x={x} y={y}>
          <Ellipse radiusX={16} radiusY={28} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Ellipse radiusX={16} radiusY={8} fill="transparent" stroke={stroke} strokeWidth={0.6} />
        </Group>
      );
    case "cajon":
      return (
        <Group x={x} y={y}>
          <Rect x={-20} y={-28} width={40} height={56} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1.5} />
          <Ellipse radiusX={10} radiusY={16} fill="transparent" stroke={stroke} strokeWidth={0.5} />
        </Group>
      );
    default:
      return (
        <Group x={x} y={y}>
          <Circle radius={20} fill={fill} stroke={stroke} strokeWidth={selected ? 2 : 1} />
        </Group>
      );
  }
}
