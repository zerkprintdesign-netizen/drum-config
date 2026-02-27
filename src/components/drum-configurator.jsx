import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

// ── Procedural Textures ──────────────────────────────────────────────────────

function createWoodTexture(baseHex, grainHex) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Layered grain lines
  for (let pass = 0; pass < 3; pass++) {
    const count = 30 + pass * 25;
    for (let i = 0; i < count; i++) {
      const x = Math.random() * size;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      let px = x, py = 0;
      while (py < size) {
        px += (Math.random() - 0.5) * (3 + pass * 2);
        py += 6 + Math.random() * 4;
        ctx.lineTo(px, py);
      }
      ctx.strokeStyle = grainHex;
      ctx.lineWidth = 0.4 + Math.random() * 0.8;
      ctx.globalAlpha = 0.1 + Math.random() * 0.25;
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Subtle grain highlight
  for (let i = 0; i < 15; i++) {
    const x = Math.random() * size;
    const grad = ctx.createLinearGradient(x - 5, 0, x + 5, 0);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(0.5, "rgba(255,255,255,0.03)");
    grad.addColorStop(1, "transparent");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createDrumheadTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");

  // Base: off-white
  ctx.fillStyle = "#EDE6D8";
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric rings (mylar look)
  for (let r = 20; r < size / 2; r += 28) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(180,170,155,0.12)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Slight centre darkening
  const radGrad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  radGrad.addColorStop(0, "rgba(100,80,60,0.04)");
  radGrad.addColorStop(1, "rgba(100,80,60,0.0)");
  ctx.fillStyle = radGrad;
  ctx.fillRect(0, 0, size, size);

  return new THREE.CanvasTexture(canvas);
}

// ── Configuration Data ───────────────────────────────────────────────────────

const FINISHES = {
  maple_natural:  { name: "Natural Maple",    base: "#C8956A", grain: "#8B5E3C", roughness: 0.88, metalness: 0.0 },
  american_walnut:{ name: "American Walnut",  base: "#5C3A1E", grain: "#3B2010", roughness: 0.82, metalness: 0.0 },
  ebony_black:    { name: "Ebony Black",      base: "#181818", grain: "#0D0D0D", roughness: 0.78, metalness: 0.03 },
  vintage_cherry: { name: "Vintage Cherry",   base: "#8B2E1E", grain: "#5C1A10", roughness: 0.80, metalness: 0.0 },
  natural_birch:  { name: "Natural Birch",    base: "#D4B896", grain: "#A8886A", roughness: 0.90, metalness: 0.0 },
  midnight_blue:  { name: "Midnight Blue",    base: "#1A2D4A", grain: "#101E30", roughness: 0.76, metalness: 0.06 },
};

const HARDWARE = {
  chrome:    { name: "Chrome",       color: "#CCCCCC", roughness: 0.08, metalness: 1.0 },
  gold:      { name: "Gold",         color: "#C8A832", roughness: 0.10, metalness: 1.0 },
  satin_black:{ name: "Satin Black", color: "#252525", roughness: 0.28, metalness: 0.92 },
};

const KITS = {
  "4pc": { label: "4-Piece", desc: "BD · SD · 2 Toms",   icon: "●●●●" },
  "5pc": { label: "5-Piece", desc: "BD · SD · 3 Toms",   icon: "●●●●●" },
  "6pc": { label: "6-Piece", desc: "BD · SD · 4 Toms",   icon: "●●●●●●" },
};

// ── Drum Builder ─────────────────────────────────────────────────────────────

function buildDrum({ diameter, depth, shellMat, hardwareMat, headTex, isBass = false }) {
  const S = 0.042; // scale: 1 inch → scene units
  const r = (diameter / 2) * S;
  const h = depth * S;
  const HT = 0.014; // hoop tube radius
  const group = new THREE.Group();

  const setShadow = (mesh) => { mesh.castShadow = true; mesh.receiveShadow = true; return mesh; };

  // ── Shell ──
  const shellGeo = new THREE.CylinderGeometry(r, r, h, 48, 1, true);
  const shellMesh = setShadow(new THREE.Mesh(shellGeo, shellMat));
  group.add(shellMesh);

  // ── Drum heads ──
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, roughness: 0.95, metalness: 0.0, side: THREE.FrontSide,
  });
  const resHeadMat = headMat.clone();

  [-1, 1].forEach(side => {
    const geo = new THREE.CircleGeometry(r * 0.995, 48);
    const mesh = setShadow(new THREE.Mesh(geo, side === 1 ? headMat : resHeadMat));
    mesh.rotation.x = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    mesh.position.y = side * (h / 2 + 0.002);
    group.add(mesh);
  });

  // ── Hoops ──
  [-1, 1].forEach(side => {
    const geo = new THREE.TorusGeometry(r + HT * 0.6, HT, 10, 48);
    const mesh = setShadow(new THREE.Mesh(geo, hardwareMat));
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = side * (h / 2 + HT * 0.5);
    group.add(mesh);
  });

  // ── Lugs ──
  const lugCount = diameter >= 22 ? 12 : diameter >= 16 ? 10 : diameter >= 13 ? 8 : 6;
  const lugGeo = new THREE.BoxGeometry(0.022, isBass ? 0.09 : 0.065, 0.015);
  const lugCapGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.012, 10);

  for (let i = 0; i < lugCount; i++) {
    const angle = (i / lugCount) * Math.PI * 2;
    const offset = r + 0.018;
    const lug = setShadow(new THREE.Mesh(lugGeo, hardwareMat));
    lug.position.set(Math.sin(angle) * offset, 0, Math.cos(angle) * offset);
    lug.rotation.y = -angle;
    group.add(lug);

    // Tension rod caps (top + bottom)
    if (!isBass) {
      [-1, 1].forEach(s => {
        const cap = setShadow(new THREE.Mesh(lugCapGeo, hardwareMat));
        const capR = r + 0.022;
        const yOff = s * (h * 0.35);
        cap.position.set(Math.sin(angle) * capR, yOff, Math.cos(angle) * capR);
        cap.rotation.z = Math.PI / 2;
        cap.rotation.y = -angle;
        group.add(cap);
      });
    }
  }

  return group;
}

// ── Kit Layout Builder ────────────────────────────────────────────────────────

function buildKit(kitId, shellMat, hardwareMat, headTex) {
  const args = { shellMat, hardwareMat, headTex };
  const group = new THREE.Group();

  // Bass drum – always present, lays on side
  const bd = buildDrum({ diameter: 22, depth: 18, isBass: true, ...args });
  bd.rotation.z = Math.PI / 2;
  bd.position.set(0, 0.38, 0);
  group.add(bd);

  // Snare
  const sn = buildDrum({ diameter: 14, depth: 6.5, ...args });
  sn.position.set(-0.9, 0.04, 0.42);
  sn.rotation.z = 0.08;
  group.add(sn);

  // Floor tom 1
  const ft1 = buildDrum({ diameter: 16, depth: 16, ...args });
  ft1.position.set(0.92, 0.34, 0.22);
  group.add(ft1);

  // Rack tom 1
  const rt1 = buildDrum({ diameter: 12, depth: 9, ...args });
  rt1.position.set(-0.22, 0.82, -0.08);
  rt1.rotation.z = -0.18;
  group.add(rt1);

  if (kitId === "5pc" || kitId === "6pc") {
    const rt2 = buildDrum({ diameter: 13, depth: 10, ...args });
    rt2.position.set(0.3, 0.76, 0.02);
    rt2.rotation.z = 0.18;
    group.add(rt2);
  }

  if (kitId === "6pc") {
    const ft2 = buildDrum({ diameter: 14, depth: 14, ...args });
    ft2.position.set(1.28, 0.3, 0.35);
    group.add(ft2);
  }

  return group;
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function DrumConfigurator() {
  const mountRef   = useRef(null);
  const engineRef  = useRef({}); // { renderer, scene, camera, drumGroup, headTex }
  const mouseRef   = useRef({ down: false, prevX: 0, prevY: 0, theta: 0.4, phi: 0.28 });
  const frameRef   = useRef(null);
  const [ready, setReady]       = useState(false);
  const [finish, setFinish]     = useState("maple_natural");
  const [hw, setHw]             = useState("chrome");
  const [kitId, setKitId]       = useState("5pc");
  const [hovered, setHovered]   = useState(null);

  // ── Scene init ────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#080808");
    scene.fog = new THREE.FogExp2("#080808", 0.28);

    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.01, 100);
    camera.position.set(0, 1.4, 3.8);

    // Lighting
    scene.add(new THREE.AmbientLight("#ffffff", 0.25));

    const key = new THREE.DirectionalLight("#FFF5EE", 2.0);
    key.position.set(3.5, 5.5, 3.0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 18;
    key.shadow.camera.left = key.shadow.camera.bottom = -3.5;
    key.shadow.camera.right = key.shadow.camera.top = 3.5;
    key.shadow.bias = -0.001;
    scene.add(key);

    const fill = new THREE.DirectionalLight("#A8C8FF", 0.5);
    fill.position.set(-3.5, 2.0, -2.0);
    scene.add(fill);

    const rim = new THREE.PointLight("#FFD080", 1.4, 10);
    rim.position.set(0.5, 3.5, -3.5);
    scene.add(rim);

    const under = new THREE.PointLight("#3040A0", 0.3, 6);
    under.position.set(0, -0.5, 0);
    scene.add(under);

    // Ground shadow catcher
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.ShadowMaterial({ opacity: 0.45 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.28;
    floor.receiveShadow = true;
    scene.add(floor);

    // Faint ground disc glow
    const glowMat = new THREE.MeshBasicMaterial({
      color: "#1A1A1A", transparent: true, opacity: 0.6,
      side: THREE.FrontSide,
    });
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.8, 64), glowMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = -0.27;
    scene.add(glow);

    // Drum group placeholder
    const drumGroup = new THREE.Group();
    scene.add(drumGroup);

    // Shared drumhead texture
    const headTex = createDrumheadTexture();

    engineRef.current = { renderer, scene, camera, drumGroup, headTex };

    // Resize handler
    const onResize = () => {
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener("resize", onResize);

    // Mouse orbit
    const m = mouseRef.current;
    const onDown = (e) => { m.down = true; m.prevX = e.clientX; m.prevY = e.clientY; };
    const onMove = (e) => {
      if (!m.down) return;
      m.theta -= (e.clientX - m.prevX) * 0.005;
      m.phi = Math.max(0.05, Math.min(1.15, m.phi - (e.clientY - m.prevY) * 0.005));
      m.prevX = e.clientX; m.prevY = e.clientY;
    };
    const onUp = () => { m.down = false; };
    const onTouch = (e) => {
      if (e.touches.length !== 1) return;
      if (e.type === "touchstart") { m.down = true; m.prevX = e.touches[0].clientX; m.prevY = e.touches[0].clientY; }
      else if (e.type === "touchmove" && m.down) {
        m.theta -= (e.touches[0].clientX - m.prevX) * 0.005;
        m.phi = Math.max(0.05, Math.min(1.15, m.phi - (e.touches[0].clientY - m.prevY) * 0.005));
        m.prevX = e.touches[0].clientX; m.prevY = e.touches[0].clientY;
      } else { m.down = false; }
    };

    renderer.domElement.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    renderer.domElement.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onUp);

    // Animate loop
    const RAD = 3.8;
    const target = new THREE.Vector3(0, 0.28, 0);
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      if (!m.down) m.theta += 0.0018;
      camera.position.set(
        target.x + RAD * Math.sin(m.theta) * Math.cos(m.phi),
        target.y + RAD * Math.sin(m.phi),
        target.z + RAD * Math.cos(m.theta) * Math.cos(m.phi)
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
    };
    animate();
    setReady(true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onUp);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  // ── Rebuild kit whenever config changes ───────────────────────────────────
  const rebuildKit = useCallback(() => {
    const { drumGroup, headTex } = engineRef.current;
    if (!drumGroup || !headTex) return;

    // Clear
    while (drumGroup.children.length) {
      const obj = drumGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      drumGroup.remove(obj);
    }

    const f = FINISHES[finish];
    const h = HARDWARE[hw];

    const woodTex = createWoodTexture(f.base, f.grain);
    woodTex.repeat.set(2.2, 1);

    const shellMat = new THREE.MeshStandardMaterial({
      map: woodTex, roughness: f.roughness, metalness: f.metalness,
    });
    const hardwareMat = new THREE.MeshStandardMaterial({
      color: h.color, roughness: h.roughness, metalness: h.metalness,
    });

    const kit = buildKit(kitId, shellMat, hardwareMat, headTex);
    drumGroup.add(kit);
  }, [finish, hw, kitId]);

  useEffect(() => {
    if (ready) rebuildKit();
  }, [ready, rebuildKit]);

  // ── UI ────────────────────────────────────────────────────────────────────
  return (
    <div style={S.root}>
      <style>{GLOBAL_CSS}</style>

      {/* ── Viewport ── */}
      <div ref={mountRef} style={S.viewport}>
        <div style={S.vignette} />
        <div style={S.brandTag}>3D DRUM CONFIGURATOR &nbsp;·&nbsp; PROTOTYPE</div>
        <div style={S.dragHint}>
          <span style={S.orb} />
          DRAG TO ORBIT
        </div>
      </div>

      {/* ── Sidebar ── */}
      <aside style={S.sidebar}>

        {/* Header */}
        <div style={S.sideHead}>
          <div style={S.sideTitle}>Configure<br />Your Kit</div>
          <div style={S.accent} />
          <div style={S.sideSubtitle}>Three.js · WebGL · PBR Materials</div>
        </div>

        {/* Kit size */}
        <ConfigSection label="Kit Configuration">
          {Object.entries(KITS).map(([id, k]) => (
            <button key={id} style={{ ...S.kitBtn, ...(kitId === id ? S.kitBtnActive : {}) }}
              onClick={() => setKitId(id)}>
              <span style={S.kitLabel}>{k.label}</span>
              <span style={{ ...S.kitDesc, ...(kitId === id ? { color: "#C8A832" } : {}) }}>{k.desc}</span>
            </button>
          ))}
        </ConfigSection>

        {/* Shell finish */}
        <ConfigSection label="Shell Finish">
          <div style={S.swatchGrid}>
            {Object.entries(FINISHES).map(([id, f]) => (
              <button key={id}
                style={{ ...S.swatch, ...(finish === id ? S.swatchActive : {}) }}
                onClick={() => setFinish(id)}
                onMouseEnter={() => setHovered(id)}
                onMouseLeave={() => setHovered(null)}>
                <div style={{
                  ...S.swatchDot,
                  background: `linear-gradient(140deg, ${f.base} 30%, ${f.grain} 100%)`,
                  boxShadow: finish === id ? `0 0 0 2px #C8A832` : "none",
                }} />
                <span style={{ ...S.swatchLabel, ...(finish === id ? { color: "#C8A832" } : {}) }}>
                  {f.name}
                </span>
              </button>
            ))}
          </div>
        </ConfigSection>

        {/* Hardware finish */}
        <ConfigSection label="Hardware">
          <div style={{ display: "flex", gap: 8 }}>
            {Object.entries(HARDWARE).map(([id, h]) => (
              <button key={id}
                style={{ ...S.hwBtn, ...(hw === id ? S.hwBtnActive : {}) }}
                onClick={() => setHw(id)}>
                <div style={{ ...S.hwDot, background: h.color,
                  boxShadow: h.metalness > 0.9
                    ? "inset -2px -2px 4px rgba(0,0,0,0.5), inset 2px 2px 4px rgba(255,255,255,0.35)"
                    : "inset -2px -2px 4px rgba(0,0,0,0.6)" }} />
                <span style={{ ...S.hwLabel, ...(hw === id ? { color: "#C8A832" } : {}) }}>{h.name}</span>
              </button>
            ))}
          </div>
        </ConfigSection>

        {/* Summary */}
        <div style={S.summary}>
          <div style={S.summaryHeader}>CURRENT BUILD</div>
          <div style={S.summaryRow}><span style={S.summaryKey}>Configuration</span><span style={S.summaryVal}>{KITS[kitId].label}</span></div>
          <div style={S.summaryRow}><span style={S.summaryKey}>Finish</span><span style={S.summaryVal}>{FINISHES[finish].name}</span></div>
          <div style={S.summaryRow}><span style={S.summaryKey}>Hardware</span><span style={S.summaryVal}>{HARDWARE[hw].name}</span></div>
          <div style={S.summaryRow}><span style={S.summaryKey}>Engine</span><span style={S.summaryVal}>Three.js r128</span></div>
        </div>
      </aside>
    </div>
  );
}

// ── Sub-component ─────────────────────────────────────────────────────────────
function ConfigSection({ label, children }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <div style={S.sectionLabel}>{label}</div>
      {children}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&family=Cormorant+Garamond:wght@300;400;600&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: #0a0a0a; }
  ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
  button { font-family: inherit; border: none; background: none; cursor: pointer; }
`;

const S = {
  root: {
    display: "flex", width: "100%", height: "100vh",
    background: "#080808", fontFamily: "'DM Sans', sans-serif",
    overflow: "hidden",
  },
  viewport: {
    flex: 1, position: "relative", cursor: "grab",
    userSelect: "none",
  },
  vignette: {
    position: "absolute", inset: 0, pointerEvents: "none", zIndex: 1,
    background: "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 35%, rgba(0,0,0,0.85) 100%)",
  },
  brandTag: {
    position: "absolute", top: 22, left: 26, zIndex: 2,
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 10, letterSpacing: "0.25em", color: "rgba(255,255,255,0.22)",
    fontWeight: 300, textTransform: "uppercase",
  },
  dragHint: {
    position: "absolute", bottom: 22, left: "50%", transform: "translateX(-50%)",
    zIndex: 2, display: "flex", alignItems: "center", gap: 9,
    color: "rgba(255,255,255,0.18)", fontSize: 10, letterSpacing: "0.2em",
  },
  orb: {
    display: "inline-block", width: 18, height: 18,
    border: "1px solid rgba(255,255,255,0.18)", borderRadius: "50%",
  },
  sidebar: {
    width: 288, background: "#0c0c0c",
    borderLeft: "1px solid rgba(255,255,255,0.05)",
    display: "flex", flexDirection: "column",
    overflowY: "auto", padding: "28px 22px 28px",
  },
  sideHead: { marginBottom: 36 },
  sideTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 26, fontWeight: 300, color: "#EEEBE4", lineHeight: 1.15,
    marginBottom: 14,
  },
  accent: { width: 28, height: 1, background: "#C8A832", marginBottom: 12 },
  sideSubtitle: {
    fontSize: 10, color: "#333", letterSpacing: "0.12em", textTransform: "uppercase",
  },
  sectionLabel: {
    fontSize: 9, letterSpacing: "0.28em", color: "#3A3A3A",
    textTransform: "uppercase", marginBottom: 14, fontWeight: 500,
  },
  kitBtn: {
    width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "11px 13px", borderRadius: 3, marginBottom: 6, cursor: "pointer",
    background: "transparent", border: "1px solid #1C1C1C", transition: "all 0.18s",
    textAlign: "left",
  },
  kitBtnActive: { background: "rgba(200,168,50,0.07)", border: "1px solid #C8A832" },
  kitLabel: { fontSize: 12, fontWeight: 500, color: "#AAA" },
  kitDesc: { fontSize: 10, color: "#3A3A3A", letterSpacing: "0.05em" },
  swatchGrid: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7,
  },
  swatch: {
    padding: "9px 7px 8px", borderRadius: 3, cursor: "pointer",
    border: "1px solid #1C1C1C", display: "flex", flexDirection: "column",
    alignItems: "center", gap: 7, background: "transparent", transition: "all 0.18s",
  },
  swatchActive: { border: "1px solid #C8A832", background: "rgba(200,168,50,0.05)" },
  swatchDot: { width: 30, height: 30, borderRadius: "50%", transition: "box-shadow 0.18s" },
  swatchLabel: { fontSize: 9, color: "#444", letterSpacing: "0.04em", textAlign: "center", lineHeight: 1.3 },
  hwBtn: {
    flex: 1, padding: "12px 6px 10px", borderRadius: 3, cursor: "pointer",
    border: "1px solid #1C1C1C", display: "flex", flexDirection: "column",
    alignItems: "center", gap: 6, background: "transparent", transition: "all 0.18s",
  },
  hwBtnActive: { border: "1px solid #C8A832", background: "rgba(200,168,50,0.05)" },
  hwDot: { width: 22, height: 22, borderRadius: "50%" },
  hwLabel: { fontSize: 9, color: "#3A3A3A", letterSpacing: "0.04em", textAlign: "center" },
  summary: {
    marginTop: "auto", paddingTop: 22, borderTop: "1px solid #161616",
  },
  summaryHeader: {
    fontSize: 8.5, letterSpacing: "0.28em", color: "#2A2A2A",
    textTransform: "uppercase", marginBottom: 12,
  },
  summaryRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: 8,
  },
  summaryKey: { fontSize: 10, color: "#333" },
  summaryVal: { fontSize: 10, color: "#C8A832", textAlign: "right" },
};
