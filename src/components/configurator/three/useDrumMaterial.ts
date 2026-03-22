import type { FinishDef, HardwareColor } from "@/lib/yamaha-config-data";

export interface MaterialParams {
  color: string;
  roughness: number;
  metalness: number;
  envMapIntensity: number;
}

export function useDrumMaterial(finish: FinishDef): MaterialParams {
  const t = finish.type;
  return {
    color: finish.hex,
    roughness:
      t === "gloss" ? 0.05
      : t === "lacquer" ? 0.1
      : t === "satin_lacquer" ? 0.35
      : t === "sparkle" ? 0.2
      : t === "matte" ? 0.7
      : t === "natural" || t === "natural_uzukuri" ? 0.5
      : t === "wrap" ? 0.4
      : t === "burst" ? 0.12
      : 0.2,
    metalness:
      t === "sparkle" ? 0.35
      : t === "gloss" ? 0.05
      : 0.0,
    envMapIntensity: t === "sparkle" ? 2.0 : 1.2,
  };
}

export function useHardwareMaterial(color: HardwareColor): MaterialParams {
  const map: Record<HardwareColor, MaterialParams> = {
    chrome: { color: "#BABABA", roughness: 0.05, metalness: 1.0, envMapIntensity: 2.0 },
    gold:   { color: "#C9922A", roughness: 0.08, metalness: 1.0, envMapIntensity: 2.0 },
    black:  { color: "#222222", roughness: 0.3,  metalness: 0.5, envMapIntensity: 1.0 },
  };
  return map[color];
}

export function drumHeadMaterial(): MaterialParams {
  return { color: "#F0EBE0", roughness: 0.85, metalness: 0.0, envMapIntensity: 0.3 };
}
