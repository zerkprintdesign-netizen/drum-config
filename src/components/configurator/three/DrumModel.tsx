"use client";

import { useEffect, useRef, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { MaterialParams } from "./useDrumMaterial";

interface Props {
  modelPath: string;
  shellMat: MaterialParams;
  hardwareMat: MaterialParams;
  headMat: MaterialParams;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

// Mesh name fragments that map to each material role
const SHELL_KEYWORDS    = ["shell", "body", "drum_body", "cylindre", "barrel", "wood"];
const HARDWARE_KEYWORDS = ["hoop", "rim", "lug", "rod", "claw", "spur", "strainer", "butt", "snare_wire", "metal", "chrome", "hardware"];
const HEAD_KEYWORDS     = ["head", "skin", "membrane", "batter", "reso"];

function classifyMesh(name: string): "shell" | "hardware" | "head" | "unknown" {
  const n = name.toLowerCase();
  if (SHELL_KEYWORDS.some((k) => n.includes(k)))    return "shell";
  if (HARDWARE_KEYWORDS.some((k) => n.includes(k))) return "hardware";
  if (HEAD_KEYWORDS.some((k) => n.includes(k)))     return "head";
  return "unknown";
}

/**
 * Loads a GLB drum model and applies finish/hardware/head materials by mesh name.
 *
 * Falls back gracefully when mesh names don't match expected patterns:
 * the largest mesh by vertex count is treated as the shell,
 * everything else is treated as hardware.
 */
export function DrumModel({
  modelPath,
  shellMat,
  hardwareMat,
  headMat,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: Props) {
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef<THREE.Group>(null);

  // Clone the scene so multiple instances don't share materials
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  // Build materials once (memoised by mat params)
  const shellMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ ...shellMat, side: THREE.FrontSide }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shellMat.color, shellMat.roughness, shellMat.metalness]
  );
  const hardwareMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ ...hardwareMat }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hardwareMat.color, hardwareMat.roughness, hardwareMat.metalness]
  );
  const headMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({ ...headMat }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [headMat.color, headMat.roughness, headMat.metalness]
  );

  useEffect(() => {
    const meshes: { mesh: THREE.Mesh; vertexCount: number; role: ReturnType<typeof classifyMesh> }[] = [];

    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const role = classifyMesh(mesh.name);
        const vertexCount = mesh.geometry.attributes.position?.count ?? 0;
        meshes.push({ mesh, vertexCount, role });
      }
    });

    // Fallback: if no meshes matched "shell", treat the largest mesh as shell
    const hasShell = meshes.some((m) => m.role === "shell");
    if (!hasShell && meshes.length > 0) {
      const largest = meshes.reduce((a, b) => (a.vertexCount > b.vertexCount ? a : b));
      largest.role = "shell";
    }

    // Apply materials
    for (const { mesh, role } of meshes) {
      switch (role) {
        case "shell":
          mesh.material = shellMaterial;
          break;
        case "hardware":
          mesh.material = hardwareMaterial;
          break;
        case "head":
          mesh.material = headMaterial;
          break;
        default:
          // Unknown — treat as hardware (safer than shell)
          mesh.material = hardwareMaterial;
          break;
      }
    }
  }, [clonedScene, shellMaterial, hardwareMaterial, headMaterial]);

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
}

// Preload all drum models at app startup for instant switching
export function preloadDrumModels() {
  useGLTF.preload("/models/drums/kick.glb");
  useGLTF.preload("/models/drums/snare.glb");
  useGLTF.preload("/models/drums/racktom.glb");
  useGLTF.preload("/models/drums/floortom.glb");
}
