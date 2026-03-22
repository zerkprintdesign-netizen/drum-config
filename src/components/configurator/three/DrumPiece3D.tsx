"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { MaterialParams } from "./useDrumMaterial";

interface Props {
  /** Radius in scene units (1 unit ≈ 2 inches) */
  radius: number;
  /** Depth (height) in scene units */
  depth: number;
  shellMat: MaterialParams;
  hardwareMat: MaterialParams;
  headMat: MaterialParams;
  /** Number of lugs. Default auto-calculated from shell size. */
  lugCount?: number;
}

/**
 * A single procedural drum piece: cylindrical shell + heads + hoops + lugs.
 * Rendered with Three.js geometry — no external 3D assets required.
 *
 * Coordinate system: cylinder Y-axis = drum axis (head faces ±Y).
 * The parent DrumKit3D rotates each piece into world space.
 */
export function DrumPiece3D({
  radius,
  depth,
  shellMat,
  hardwareMat,
  headMat,
  lugCount,
}: Props) {
  const SHELL_THICKNESS = 0.04;
  const HOOP_TUBE = 0.045;
  const HOOP_RADIUS = radius + HOOP_TUBE * 0.5;
  const HEAD_RADIUS = radius - SHELL_THICKNESS * 0.5;
  const LUG_RADIUS_OUTER = radius + 0.08;
  const LUG_H = Math.max(depth * 0.28, 0.12);

  const numLugs = lugCount ?? (radius > 0.9 ? 8 : radius > 0.55 ? 6 : 6);

  const lugAngles = useMemo(
    () =>
      Array.from({ length: numLugs }, (_, i) => (i / numLugs) * Math.PI * 2),
    [numLugs]
  );

  return (
    <group>
      {/* ── Outer shell (open-ended cylinder) ─────────────────────── */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, depth, 48, 1, true]} />
        <meshStandardMaterial {...shellMat} side={THREE.DoubleSide} />
      </mesh>

      {/* ── Inner shell (slightly smaller, dark interior) ───────────── */}
      <mesh>
        <cylinderGeometry
          args={[radius - SHELL_THICKNESS, radius - SHELL_THICKNESS, depth, 48, 1, true]}
        />
        <meshStandardMaterial color="#0e0e0e" roughness={0.9} metalness={0} side={THREE.BackSide} />
      </mesh>

      {/* ── Batter head (top) ──────────────────────────────────────── */}
      <mesh position={[0, depth / 2, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[HEAD_RADIUS, 48]} />
        <meshStandardMaterial {...headMat} />
      </mesh>

      {/* ── Resonant head (bottom) ─────────────────────────────────── */}
      <mesh position={[0, -depth / 2, 0]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[HEAD_RADIUS, 48]} />
        <meshStandardMaterial {...headMat} opacity={0.75} transparent />
      </mesh>

      {/* ── Batter hoop ────────────────────────────────────────────── */}
      <mesh position={[0, depth / 2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[HOOP_RADIUS, HOOP_TUBE, 10, 48]} />
        <meshStandardMaterial {...hardwareMat} />
      </mesh>

      {/* ── Resonant hoop ──────────────────────────────────────────── */}
      <mesh position={[0, -depth / 2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[HOOP_RADIUS, HOOP_TUBE, 10, 48]} />
        <meshStandardMaterial {...hardwareMat} />
      </mesh>

      {/* ── Lugs ────────────────────────────────────────────────────── */}
      {lugAngles.map((angle, i) => {
        const x = Math.cos(angle) * LUG_RADIUS_OUTER;
        const z = Math.sin(angle) * LUG_RADIUS_OUTER;
        return (
          <mesh key={i} position={[x, 0, z]} rotation={[0, -angle, 0]} castShadow>
            <boxGeometry args={[0.06, LUG_H, 0.04]} />
            <meshStandardMaterial {...hardwareMat} />
          </mesh>
        );
      })}

      {/* ── Tension rods (thin lines from hoop to lug) ─────────────── */}
      {lugAngles.map((angle, i) => {
        const x = Math.cos(angle) * (radius + HOOP_TUBE);
        const z = Math.sin(angle) * (radius + HOOP_TUBE);
        const rodH = depth * 0.42;
        return (
          <group key={`rod-${i}`}>
            <mesh position={[x, depth / 2 - rodH / 2, z]}>
              <cylinderGeometry args={[0.01, 0.01, rodH, 6]} />
              <meshStandardMaterial {...hardwareMat} />
            </mesh>
            <mesh position={[x, -(depth / 2 - rodH / 2), z]}>
              <cylinderGeometry args={[0.01, 0.01, rodH, 6]} />
              <meshStandardMaterial {...hardwareMat} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
