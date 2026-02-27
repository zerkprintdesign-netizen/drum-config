# Drum Configurator — Blender → GLB Pipeline Guide

## Overview

This document covers everything needed to model, rig, and export drum components
from Blender so they load correctly into the Three.js configurator.

---

## 1. File Structure

```
public/
├── models/
│   ├── shells/
│   │   ├── shell_bd_22x18.glb
│   │   ├── shell_snare_14x65.glb
│   │   ├── shell_tom_12x9.glb
│   │   ├── shell_ft_16x16.glb
│   │   └── ...
│   ├── hardware/
│   │   ├── lug_single.glb
│   │   ├── lug_double.glb
│   │   ├── hoop_14.glb
│   │   ├── tension_rod.glb
│   │   └── ...
│   ├── heads/
│   │   ├── head_14_batter.glb
│   │   ├── head_14_reso.glb
│   │   └── ...
│   ├── cymbals/
│   │   ├── hihat_14.glb
│   │   ├── crash_16.glb
│   │   └── ...
│   └── stands/
│       ├── hihat_stand.glb
│       ├── cymbal_stand_crash.glb
│       └── ...
└── assets-manifest.json   ← the loader reads this at startup
```

---

## 2. Blender Scene Setup

### Units
- Set scene units to **Metric**, scale = **0.01** (1 Blender unit = 1 cm)
- A 22" bass drum shell = 55.88 cm diameter in Blender
- Real-world reference table:

| Drum      | Diameter (cm) | Depth (cm) |
|-----------|---------------|------------|
| BD 22×18  | 55.88         | 45.72      |
| BD 20×18  | 50.80         | 45.72      |
| Snare 14×6.5 | 35.56      | 16.51      |
| Tom 12×9  | 30.48         | 22.86      |
| FT 16×16  | 40.64         | 40.64      |

### Origin / Pivot Point
- **All drum shells**: origin at the **geometric centre** (centred on Y axis, half-depth on Z)
- **Lugs**: origin at the **back face** (the face that contacts the shell)
- **Hoops**: origin at **centre**, lying flat (ring in XZ plane)
- **Tension rods**: origin at **top** (threading point)
- **Cymbal stands**: origin at **base plate** centre
- This matters — the loader places objects relative to their origin

### Coordinate Axes
- Blender Y-up → GLB export converts to **Y-up** automatically with `+Y Up` export setting
- Shell should run along the **Y axis** (open ends facing +Y and -Y)

---

## 3. Material Naming Convention

The loader identifies which material slot to override by the material's name in Blender.
Name your materials exactly as follows:

| Blender Material Name | Slot Override    | Description              |
|-----------------------|------------------|--------------------------|
| `Mat_Shell`           | shell            | Shell wrap / lacquer     |
| `Mat_Hardware`        | hardware         | Metal parts              |
| `Mat_Head_Batter`     | head             | Batter drumhead          |
| `Mat_Head_Reso`       | head             | Resonant head            |
| `Mat_Cymbal`          | cymbal           | Cymbal brass             |
| `Mat_Rubber`          | rubber           | Feet / tips (no override)|

Any material NOT in this list is kept as exported (use for logos, engravings, etc.)

---

## 4. Mesh Naming Convention

Name each mesh object so the loader can identify it for programmatic placement:

```
Shell_BD_22         ← shell cylinder
Hoop_Top            ← batter-side hoop
Hoop_Bottom         ← reso-side hoop
Lug_01 … Lug_12     ← individual lugs (loader ignores these if using radial distribution)
TensionRod_01 …     ← tension rods
Head_Batter         ← batter head disc
Head_Reso           ← reso head disc
Spur_L              ← left bass drum spur
Spur_R              ← right bass drum spur
```

---

## 5. Blender Export Settings

**File → Export → glTF 2.0 (.glb/.gltf)**

```
Format:             GLB (single binary file)
Include:            ✓ Selected Objects  (export one component at a time)
Transform:          ✓ +Y Up
Geometry:           ✓ Apply Modifiers
                    ✓ UVs
                    ✓ Normals
                    ✓ Tangents          ← required for normal maps
                    ✗ Vertex Colors     (unless used)
Materials:          ✓ Export
                    Format: PBR Extensions
Compression:        ✓ Draco             ← HIGHLY recommended (50-80% size reduction)
                    Level: 6
```

### Draco Compression
Enable it. A 500 KB shell mesh becomes ~80 KB. The Three.js DRACOLoader handles
decompression automatically using the Draco WASM decoder.

Draco decoder files (from Three.js `examples/jsm/libs/draco/`):
```
public/draco/
├── draco_decoder.wasm
├── draco_decoder.js
└── draco_wasm_wrapper.js
```

---

## 6. Level of Detail (LOD) Strategy

Export each component at multiple resolutions for performance:

| LOD   | Poly Budget    | Distance    | Suffix       |
|-------|----------------|-------------|--------------|
| LOD0  | Full (8-16K)   | < 2m        | `_lod0.glb`  |
| LOD1  | Medium (3-5K)  | 2–5m        | `_lod1.glb`  |
| LOD2  | Low (500-1K)   | > 5m        | `_lod2.glb`  |

For a configurator where camera distance is controlled, LOD1 is often sufficient.

---

## 7. Texture Baking (Optional but Recommended)

For hardware pieces, bake the following in Blender before export:

1. **Normal map** — captures fine detail (screw threads, knurling, chamfers)
   - Use "Bake Type: Normal", Margin 4px, 1024×1024 or 2048×2048
   - Name: `lug_single_n.png` → embed in GLB or reference externally

2. **AO map** — pre-baked ambient occlusion for crevices
   - Use "Bake Type: Ambient Occlusion", 512×512 is fine
   - Plug into the AO socket of the PBR shader in Blender before export

3. **Roughness variation** — painted roughness variation adds realism
   - New metal: lower roughness at edges (wear highlight)
   - Used drum: higher roughness, some scratches

---

## 8. Shell Texture UV Layout

Shells need a specific UV layout for the wood/wrap texture to tile correctly:

```
UV Island: Shell cylinder
  - U axis: wraps around the cylinder circumference (1 full repeat = full circumference)
  - V axis: runs along the shell depth

Recommended UV scale in Blender:
  - U: 1.0 (one full texture repeat around shell)
  - V: ~0.4–0.6 (partial repeat so grain lines look natural, not too compressed)
```

The loader applies the procedural wood texture as a `map` on `MeshStandardMaterial`.
The texture's `repeat` is set to `(2.5, 1.0)` to control tiling.
For real textures baked into the GLB, this is already baked into the UV.

---

## 9. Recommended Polygon Budgets

| Component         | Target Tris  | Notes                           |
|-------------------|--------------|---------------------------------|
| Shell (any size)  | 2,000–4,000  | CylGeo with 64+ segs            |
| Hoop              | 1,500–2,500  | Torus with 48 segs              |
| Single lug        | 800–1,200    | Bevel all hard edges            |
| Double lug        | 1,200–1,800  |                                 |
| Tension rod       | 200–400      |                                 |
| Cymbal (crash)    | 3,000–5,000  | LatheGeo + bell                 |
| Cymbal stand      | 2,000–3,000  | Low priority — often off-screen |
| Drumhead          | 500–800      | CircleGeo is fine               |
| Snare strainer    | 1,500–2,500  | Most visible hardware piece     |

**Total kit budget target: ~80,000 tris** for smooth 60fps on mid-range hardware.

---

## 10. Quick Checklist Before Export

- [ ] Origin placed correctly (see §3)
- [ ] All modifiers applied
- [ ] No duplicate vertices (Mesh → Merge by Distance)
- [ ] Normals pointing outward (Overlay → Face Orientation — all blue)
- [ ] Material names match convention (see §3)
- [ ] Draco compression enabled
- [ ] Export one component per GLB file
- [ ] File saved to correct folder in `public/models/`
- [ ] Path added to `assets-manifest.json`
