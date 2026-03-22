# Drum GLB Models

Place your exported GLB files here. Each file should contain named meshes:

## Required files
- `kick.glb` — Bass drum
- `snare.glb` — Snare drum
- `racktom.glb` — Rack tom (used for both tom 1 and tom 2, scaled differently)
- `floortom.glb` — Floor tom

## Required mesh names (set in Blender before export)
The material-swapping code looks for these names (case-insensitive, partial match):
- `Shell` — the drum body/shell (gets the finish colour)
- `BatterHoop` or `TopHoop` — batter side hoop/rim (gets hardware colour)
- `ResonantHoop` or `BottomHoop` — resonant side hoop (gets hardware colour)
- `Lugs` or `Lug` — lugs and tension rods (gets hardware colour)
- `BatterHead` or `Head` — batter drum head (gets white/cream material)
- `ResonantHead` or `ResoHead` — resonant head (gets semi-transparent material)

If your model doesn't have these exact names, the code falls back to:
- Largest mesh by face count = Shell
- All other metal-looking meshes = Hardware

## Blender workflow
1. Import the downloaded GLTF/FBX
2. In the Outliner, identify which mesh is the shell body
3. Rename objects: select object → F2 to rename
4. Select only the drum's objects → File → Export → GLTF 2.0
5. Enable: Selected Objects Only, Apply Modifiers, Y Up

## License attribution (CC BY 4.0)
If using the art.katja Sketchfab model, credit must appear in the app.
Add to site footer: "3D drum models by art.katja (CC BY 4.0, sketchfab.com)"
