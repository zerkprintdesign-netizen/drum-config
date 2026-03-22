"use client";

import { Suspense } from "react";
import type { FinishDef, HardwareColor, ShellPack } from "@/lib/yamaha-config-data";
import { useDrumMaterial, useHardwareMaterial, drumHeadMaterial } from "./useDrumMaterial";
import { DrumModel } from "./DrumModel";
import { DrumPiece3D } from "./DrumPiece3D";

interface Props {
  pack: ShellPack;
  finish: FinishDef;
  hardwareColor: HardwareColor;
  /** Use real GLB models (true) or procedural fallback (false) */
  useModels?: boolean;
}

/**
 * Positions a full drum kit in 3D space.
 *
 * When real GLB models are available in /public/models/drums/,
 * set useModels=true to load them. Falls back to procedural geometry.
 *
 * Scale: 1 unit ≈ 2 inches.
 */
export function DrumKit3D({ pack, finish, hardwareColor, useModels = false }: Props) {
  const shellMat    = useDrumMaterial(finish);
  const hardwareMat = useHardwareMaterial(hardwareColor);
  const headMat     = drumHeadMaterial();

  const { bassDrum, toms, floorToms } = pack.sizes;
  const S = 0.5; // 1 inch = 0.5 scene units

  const kick  = bassDrum[0]  ?? { d: 22, h: 18 };
  const tom1  = toms[0]      ?? { d: 10, h: 8  };
  const tom2  = toms[1]      ?? { d: 12, h: 9  };
  const floor = floorToms[0] ?? { d: 16, h: 16 };

  const kickR  = (kick.d  / 2) * S;
  const kickD  = kick.h          * S;
  const tom1R  = (tom1.d  / 2) * S;
  const tom1D  = tom1.h          * S;
  const tom2R  = (tom2.d  / 2) * S;
  const tom2D  = tom2.h          * S;
  const floorR = (floor.d / 2) * S;
  const floorD = floor.h         * S;
  const snareR = 7 * S;   // 14" snare
  const snareD = 2.75 * S; // 5.5"

  const TOM_TILT   = 0.45;
  const FLOOR_TILT = 0.1;
  const SNARE_TILT = 0.3;

  if (useModels) {
    // ── GLB model mode ────────────────────────────────────────────────────────
    // Scale each model so it represents the correct drum size.
    // A drum loaded at scale=1 is assumed to represent a "reference" size;
    // we scale proportionally from there.
    const REF_KICK_D  = 22; // inches — the model's reference size
    const REF_TOM_D   = 12;
    const REF_FLOOR_D = 16;
    const REF_SNARE_D = 14;

    return (
      <group>
        {/* Kick */}
        <Suspense fallback={<ProceduralKick kickR={kickR} kickD={kickD} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} />}>
          <DrumModel
            modelPath="/models/drums/kick.glb"
            shellMat={shellMat}
            hardwareMat={hardwareMat}
            headMat={headMat}
            scale={(kick.d / REF_KICK_D) * S * 2}
            position={[0, kickR * 0.6, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
        </Suspense>

        {/* Rack tom 1 */}
        <Suspense fallback={<ProceduralTom tomR={tom1R} tomD={tom1D} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} position={[-kickR * 0.7, kickR * 1.3 + tom1R * 0.5, -kickD * 0.25]} rotation={[TOM_TILT, 0.15, 0]} />}>
          <DrumModel
            modelPath="/models/drums/racktom.glb"
            shellMat={shellMat}
            hardwareMat={hardwareMat}
            headMat={headMat}
            scale={(tom1.d / REF_TOM_D) * S * 2}
            position={[-kickR * 0.7, kickR * 1.3 + tom1R * 0.5, -kickD * 0.25]}
            rotation={[TOM_TILT, 0.15, 0]}
          />
        </Suspense>

        {/* Rack tom 2 */}
        <Suspense fallback={<ProceduralTom tomR={tom2R} tomD={tom2D} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} position={[kickR * 0.55, kickR * 1.35 + tom2R * 0.5, -kickD * 0.2]} rotation={[TOM_TILT, -0.1, 0]} />}>
          <DrumModel
            modelPath="/models/drums/racktom.glb"
            shellMat={shellMat}
            hardwareMat={hardwareMat}
            headMat={headMat}
            scale={(tom2.d / REF_TOM_D) * S * 2}
            position={[kickR * 0.55, kickR * 1.35 + tom2R * 0.5, -kickD * 0.2]}
            rotation={[TOM_TILT, -0.1, 0]}
          />
        </Suspense>

        {/* Floor tom */}
        <Suspense fallback={<ProceduralFloor floorR={floorR} floorD={floorD} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} />}>
          <DrumModel
            modelPath="/models/drums/floortom.glb"
            shellMat={shellMat}
            hardwareMat={hardwareMat}
            headMat={headMat}
            scale={(floor.d / REF_FLOOR_D) * S * 2}
            position={[kickR * 1.9, floorR * 0.6, kickD * 0.1]}
            rotation={[FLOOR_TILT, 0, 0]}
          />
        </Suspense>

        {/* Snare */}
        <Suspense fallback={<ProceduralSnare snareR={snareR} snareD={snareD} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} />}>
          <DrumModel
            modelPath="/models/drums/snare.glb"
            shellMat={shellMat}
            hardwareMat={hardwareMat}
            headMat={headMat}
            scale={(14 / REF_SNARE_D) * S * 2}
            position={[-kickR * 1.55, snareR * 0.35, kickD * 0.7]}
            rotation={[SNARE_TILT, 0.2, -0.12]}
          />
        </Suspense>
      </group>
    );
  }

  // ── Procedural fallback (used while GLB files are not yet placed) ──────────
  return (
    <group>
      <group position={[0, kickR * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <DrumPiece3D radius={kickR} depth={kickD} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} lugCount={8} />
      </group>

      <group position={[-kickR * 0.7, kickR * 1.3 + tom1R * 0.5, -kickD * 0.25]} rotation={[TOM_TILT, 0.15, 0]}>
        <DrumPiece3D radius={tom1R} depth={tom1D} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} lugCount={6} />
      </group>

      <group position={[kickR * 0.55, kickR * 1.35 + tom2R * 0.5, -kickD * 0.2]} rotation={[TOM_TILT, -0.1, 0]}>
        <DrumPiece3D radius={tom2R} depth={tom2D} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} lugCount={6} />
      </group>

      <group position={[kickR * 1.9, floorR * 0.6, kickD * 0.1]} rotation={[FLOOR_TILT, 0, 0]}>
        <DrumPiece3D radius={floorR} depth={floorD} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} lugCount={8} />
        {[-1, 0, 1].map((i) => {
          const angle = (i / 3) * Math.PI * 2 + Math.PI;
          return (
            <mesh key={i} position={[Math.cos(angle) * floorR * 0.85, -floorD / 2 - 0.15, Math.sin(angle) * floorR * 0.85]}>
              <cylinderGeometry args={[0.03, 0.025, 0.35, 8]} />
              <meshStandardMaterial {...hardwareMat} />
            </mesh>
          );
        })}
      </group>

      <group position={[-kickR * 1.55, snareR * 0.35, kickD * 0.7]} rotation={[SNARE_TILT, 0.2, -0.12]}>
        <DrumPiece3D radius={snareR} depth={snareD} shellMat={shellMat} hardwareMat={hardwareMat} headMat={headMat} lugCount={8} />
        <mesh position={[0, -snareD / 2 - 0.01, 0]}>
          <boxGeometry args={[snareR * 1.6, 0.02, 0.06]} />
          <meshStandardMaterial color="#888888" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

// ── Procedural fallback components (shown while GLB loads) ───────────────────

function ProceduralKick({ kickR, kickD, shellMat, hardwareMat, headMat }: Record<string, unknown>) {
  const r = kickR as number, d = kickD as number;
  return <group position={[0, r * 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}><DrumPiece3D radius={r} depth={d} shellMat={shellMat as never} hardwareMat={hardwareMat as never} headMat={headMat as never} lugCount={8} /></group>;
}
function ProceduralTom({ tomR, tomD, shellMat, hardwareMat, headMat, position, rotation }: Record<string, unknown>) {
  return <group position={position as never} rotation={rotation as never}><DrumPiece3D radius={tomR as number} depth={tomD as number} shellMat={shellMat as never} hardwareMat={hardwareMat as never} headMat={headMat as never} lugCount={6} /></group>;
}
function ProceduralFloor({ floorR, floorD, shellMat, hardwareMat, headMat }: Record<string, unknown>) {
  const r = floorR as number, d = floorD as number;
  return <group position={[r * 1.9, r * 0.6, 0]}><DrumPiece3D radius={r} depth={d} shellMat={shellMat as never} hardwareMat={hardwareMat as never} headMat={headMat as never} lugCount={8} /></group>;
}
function ProceduralSnare({ snareR, snareD, shellMat, hardwareMat, headMat }: Record<string, unknown>) {
  const r = snareR as number, d = snareD as number;
  return <group position={[-r * 1.55, r * 0.35, 0]}><DrumPiece3D radius={r} depth={d} shellMat={shellMat as never} hardwareMat={hardwareMat as never} headMat={headMat as never} lugCount={8} /></group>;
}
