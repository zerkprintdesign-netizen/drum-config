"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import type { FinishDef, HardwareColor, ShellPack } from "@/lib/yamaha-config-data";
import { DrumKit3D } from "./DrumKit3D";

interface Props {
  pack: ShellPack;
  finish: FinishDef;
  hardwareColor: HardwareColor;
  /** Set true once GLB files are placed in /public/models/drums/ */
  useModels?: boolean;
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <pointLight position={[-5, 8, -3]} intensity={0.6} color="#fff5e0" />
      <pointLight position={[5, 2, 8]} intensity={0.3} color="#e0f0ff" />
    </>
  );
}

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color="#0a0a0a" roughness={0.9} metalness={0.0} />
    </mesh>
  );
}

export function KitScene({ pack, finish, hardwareColor, useModels = false }: Props) {
  return (
    <Canvas
      shadows
      camera={{ position: [2, 4.5, 9], fov: 48 }}
      style={{ background: "#0d0d0d" }}
      dpr={[1, 2]}
    >
      <Lights />
      <Floor />

      <Suspense fallback={null}>
        <Environment preset="studio" />

        <ContactShadows
          position={[0, -0.49, 0]}
          opacity={0.55}
          scale={18}
          blur={2.5}
          far={4}
          color="#000000"
        />

        <DrumKit3D pack={pack} finish={finish} hardwareColor={hardwareColor} useModels={useModels} />
      </Suspense>

      <OrbitControls
        enableDamping
        dampingFactor={0.06}
        minPolarAngle={Math.PI / 8}
        maxPolarAngle={Math.PI / 2.1}
        minDistance={6}
        maxDistance={18}
        target={[0.5, 1.2, 0]}
        makeDefault
      />
    </Canvas>
  );
}
