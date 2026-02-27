import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";

// ═══════════════════════════════════════════════════════════════════════════════
// JSON CONFIG SYSTEM  (mirrors prefabs.json + materials.json + scene.json)
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
  scene: {
    background: "#060606",
    fog: { color: "#060606", density: 0.22 },
    camera: { fov: 40, near: 0.01, far: 100, target: [0, 0.32, 0] },
    orbitRadius: 3.9,
    toneMapping: "aces",
    exposure: 1.4,
  },

  lights: [
    { type: "ambient",     color: "#ffffff", intensity: 0.18 },
    { type: "directional", color: "#FFF6F0", intensity: 2.2,  pos: [3.5, 6.0, 3.0], shadow: true  },
    { type: "directional", color: "#A0C4FF", intensity: 0.55, pos: [-4.0, 2.0, -2.5] },
    { type: "point",       color: "#FFD090", intensity: 1.6,  pos: [0.6, 4.0, -3.8], decay: 10   },
    { type: "point",       color: "#2030A0", intensity: 0.35, pos: [0, -0.6, 0],     decay: 5    },
    { type: "spot",        color: "#ffffff", intensity: 1.8,  pos: [0, 6, 0], target: [0,0,0], angle: 0.55, penumbra: 0.9 },
  ],

  // ── Shell finishes ──────────────────────────────────────────────────────────
  finishes: {
    maple_natural:   { name: "Natural Maple",    base: "#C8956A", grain: "#8B5E3C", roughness: 0.88, metalness: 0.01, category: "wood" },
    american_walnut: { name: "American Walnut",  base: "#5C3A1E", grain: "#3B2010", roughness: 0.82, metalness: 0.01, category: "wood" },
    ebony_black:     { name: "Ebony Black",      base: "#191919", grain: "#0E0E0E", roughness: 0.72, metalness: 0.04, category: "lacquer" },
    vintage_cherry:  { name: "Vintage Cherry",   base: "#8B2E1E", grain: "#5C1A10", roughness: 0.80, metalness: 0.01, category: "wood" },
    natural_birch:   { name: "Natural Birch",    base: "#D4B896", grain: "#A8886A", roughness: 0.91, metalness: 0.00, category: "wood" },
    midnight_blue:   { name: "Midnight Blue",    base: "#1A2D4A", grain: "#101E30", roughness: 0.70, metalness: 0.06, category: "lacquer" },
    burgundy:        { name: "Burgundy",         base: "#4A1020", grain: "#2D080E", roughness: 0.68, metalness: 0.05, category: "lacquer" },
    pearl_white:     { name: "Pearl White",      base: "#E8E6E0", grain: "#C8C4BB", roughness: 0.65, metalness: 0.08, category: "wrap" },
  },

  // ── Hardware ────────────────────────────────────────────────────────────────
  hardware: {
    chrome:      { name: "Chrome",        color: "#C8C8C8", roughness: 0.06, metalness: 1.0 },
    gold:        { name: "Brushed Gold",  color: "#B8952C", roughness: 0.22, metalness: 0.96 },
    satin_black: { name: "Satin Black",   color: "#222222", roughness: 0.30, metalness: 0.90 },
    bronze:      { name: "Antique Bronze",color: "#7C5A2A", roughness: 0.35, metalness: 0.85 },
  },

  // ── Kit presets ─────────────────────────────────────────────────────────────
  kits: {
    "3pc": {
      label: "3-Piece",
      desc: "BD 22" · SD 14" · FT 16"",
      pieces: [
        { id: "bd",  role: "bass",  d: 22, h: 18, pos: [0, 0.38, 0],      rot: [0, 0, Math.PI/2] },
        { id: "sn",  role: "snare", d: 14, h: 6.5,pos: [-0.92, 0.04, 0.44],rot: [0, 0, 0.08] },
        { id: "ft1", role: "floor", d: 16, h: 16, pos: [0.92, 0.34, 0.22],rot: [0, 0, 0] },
      ]
    },
    "4pc": {
      label: "4-Piece",
      desc: "BD 22" · SD 14" · TT 12" · FT 16"",
      pieces: [
        { id: "bd",  role: "bass",  d: 22, h: 18, pos: [0, 0.38, 0],      rot: [0, 0, Math.PI/2] },
        { id: "sn",  role: "snare", d: 14, h: 6.5,pos: [-0.92, 0.04, 0.44],rot: [0, 0, 0.08] },
        { id: "rt1", role: "rack",  d: 12, h: 9,  pos: [-0.22, 0.84, -0.08],rot:[0, 0, -0.18] },
        { id: "ft1", role: "floor", d: 16, h: 16, pos: [0.92, 0.34, 0.22],rot: [0, 0, 0] },
      ]
    },
    "5pc": {
      label: "5-Piece",
      desc: "BD 22" · SD 14" · TT 10"/12" · FT 16"",
      pieces: [
        { id: "bd",  role: "bass",  d: 22, h: 18, pos: [0, 0.38, 0],       rot: [0, 0, Math.PI/2] },
        { id: "sn",  role: "snare", d: 14, h: 6.5,pos: [-0.92, 0.04, 0.44],rot: [0, 0, 0.08] },
        { id: "rt1", role: "rack",  d: 10, h: 8,  pos: [-0.36, 0.90, -0.06],rot:[0, 0, -0.22] },
        { id: "rt2", role: "rack",  d: 12, h: 9,  pos: [0.22, 0.82, 0.0],  rot: [0, 0, 0.18] },
        { id: "ft1", role: "floor", d: 16, h: 16, pos: [0.92, 0.34, 0.22], rot: [0, 0, 0] },
      ]
    },
    "6pc": {
      label: "6-Piece",
      desc: "BD 22" · SD 14" · TT 10"/12"/13" · FT 14"/16"",
      pieces: [
        { id: "bd",  role: "bass",  d: 22, h: 18, pos: [0, 0.38, 0],       rot: [0, 0, Math.PI/2] },
        { id: "sn",  role: "snare", d: 14, h: 6.5,pos: [-0.92, 0.04, 0.44],rot: [0, 0, 0.08] },
        { id: "rt1", role: "rack",  d: 10, h: 8,  pos: [-0.46, 0.92, -0.06],rot:[0, 0, -0.24] },
        { id: "rt2", role: "rack",  d: 12, h: 9,  pos: [0.10,  0.86, -0.02],rot:[0, 0, 0.14] },
        { id: "rt3", role: "rack",  d: 13, h: 10, pos: [0.58,  0.76,  0.10],rot:[0, 0, 0.20] },
        { id: "ft1", role: "floor", d: 16, h: 16, pos: [1.02, 0.34, 0.22], rot: [0, 0, 0] },
        { id: "ft2", role: "floor", d: 14, h: 14, pos: [1.38, 0.30, 0.36], rot: [0, 0, 0] },
      ]
    },
  },

  // ── Cymbal layout per kit ───────────────────────────────────────────────────
  cymbals: {
    "3pc": [
      { type: "hihat",  d: 14, pos: [-1.4, 1.0,  0.1],  tilt: 0.04 },
      { type: "ride",   d: 20, pos: [1.3,  1.15, -0.1], tilt: 0.16 },
    ],
    "4pc": [
      { type: "hihat",  d: 14, pos: [-1.4, 1.0,  0.1],  tilt: 0.04 },
      { type: "crash",  d: 16, pos: [-0.8, 1.3,  -0.2], tilt: 0.18 },
      { type: "ride",   d: 20, pos: [1.3,  1.15, -0.1], tilt: 0.16 },
    ],
    "5pc": [
      { type: "hihat",  d: 14, pos: [-1.5, 1.05, 0.15], tilt: 0.04 },
      { type: "crash",  d: 16, pos: [-0.8, 1.35, -0.2], tilt: 0.20 },
      { type: "crash",  d: 18, pos: [0.9,  1.35, -0.2], tilt: 0.18 },
      { type: "ride",   d: 20, pos: [1.5,  1.15, -0.1], tilt: 0.16 },
    ],
    "6pc": [
      { type: "hihat",  d: 14, pos: [-1.6, 1.05, 0.15], tilt: 0.04 },
      { type: "crash",  d: 16, pos: [-1.0, 1.40, -0.2], tilt: 0.22 },
      { type: "crash",  d: 18, pos: [0.6,  1.40, -0.2], tilt: 0.18 },
      { type: "ride",   d: 20, pos: [1.6,  1.20, -0.1], tilt: 0.16 },
      { type: "china",  d: 16, pos: [1.5,  1.55, 0.5],  tilt: -0.4 },
    ],
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// IBL ENVIRONMENT BUILDER — synthetic studio room
// ═══════════════════════════════════════════════════════════════════════════════

function buildStudioEnvironment(renderer) {
  const size = 256;
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const canvas = document.createElement("canvas");
  canvas.width = size * 4; canvas.height = size * 2;
  const ctx = canvas.getContext("2d");

  // Dark studio background
  ctx.fillStyle = "#0A0A0A";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Softbox top
  const sbTop = ctx.createRadialGradient(canvas.width/2, 0, 10, canvas.width/2, 0, canvas.height*0.7);
  sbTop.addColorStop(0,   "rgba(240,235,225,0.55)");
  sbTop.addColorStop(0.3, "rgba(220,215,205,0.12)");
  sbTop.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = sbTop;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Left fill light — cool blue
  const ltFill = ctx.createRadialGradient(0, canvas.height*0.5, 5, 0, canvas.height*0.5, canvas.width*0.4);
  ltFill.addColorStop(0,   "rgba(80,120,200,0.25)");
  ltFill.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = ltFill;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Right back rim — warm amber
  const rtRim = ctx.createRadialGradient(canvas.width, canvas.height*0.3, 5, canvas.width, canvas.height*0.3, canvas.width*0.45);
  rtRim.addColorStop(0,   "rgba(200,160,60,0.30)");
  rtRim.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = rtRim;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Floor bounce
  const floorBounce = ctx.createRadialGradient(canvas.width/2, canvas.height, 5, canvas.width/2, canvas.height, canvas.height*0.8);
  floorBounce.addColorStop(0,   "rgba(40,35,30,0.18)");
  floorBounce.addColorStop(1,   "rgba(0,0,0,0)");
  ctx.fillStyle = floorBounce;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const envMap = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return envMap;
}

// ═══════════════════════════════════════════════════════════════════════════════
// PROCEDURAL TEXTURES
// ═══════════════════════════════════════════════════════════════════════════════

const texCache = {};

function getWoodTexture(finish) {
  const key = `wood_${finish}`;
  if (texCache[key]) return texCache[key];
  const f = CONFIG.finishes[finish];
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = f.base;
  ctx.fillRect(0, 0, size, size);

  // Category-specific treatment
  if (f.category === "lacquer") {
    // Lacquer: tighter, shinier surface noise
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * size;
      ctx.beginPath(); ctx.moveTo(x, 0);
      let px = x, py = 0;
      while (py < size) { px += (Math.random()-0.5)*2; py += 8+Math.random()*5; ctx.lineTo(px, py); }
      ctx.strokeStyle = f.grain; ctx.lineWidth = 0.3; ctx.globalAlpha = 0.08+Math.random()*0.12; ctx.stroke();
    }
    // Lacquer sheen
    for (let i = 0; i < 5; i++) {
      const x = Math.random()*size*0.6 + size*0.2;
      const grad = ctx.createLinearGradient(x-40, 0, x+40, 0);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.5, "rgba(255,255,255,0.04)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad; ctx.globalAlpha = 1; ctx.fillRect(0, 0, size, size);
    }
  } else if (f.category === "wrap") {
    // Pearl wrap: sparkle pattern
    ctx.globalAlpha = 1;
    for (let i = 0; i < 2200; i++) {
      const sx = Math.random()*size, sy = Math.random()*size;
      const sr = 0.5 + Math.random()*1.2;
      const alpha = 0.05 + Math.random()*0.25;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI*2); ctx.fill();
    }
  } else {
    // Wood: natural grain
    for (let pass = 0; pass < 3; pass++) {
      const count = 35 + pass*30;
      for (let i = 0; i < count; i++) {
        const x = Math.random()*size;
        ctx.beginPath(); ctx.moveTo(x, 0);
        let px = x, py = 0;
        while (py < size) { px += (Math.random()-0.5)*(4+pass*2); py += 5+Math.random()*5; ctx.lineTo(px, py); }
        ctx.strokeStyle = f.grain; ctx.lineWidth = 0.4+Math.random()*0.9;
        ctx.globalAlpha = 0.08+Math.random()*0.22; ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;

  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  texCache[key] = t;
  return t;
}

function getDrumheadTexture() {
  if (texCache.head) return texCache.head;
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#EAE3D5"; ctx.fillRect(0, 0, size, size);
  for (let r = 18; r < size/2; r += 26) {
    ctx.beginPath(); ctx.arc(size/2, size/2, r, 0, Math.PI*2);
    ctx.strokeStyle = "rgba(160,150,135,0.10)"; ctx.lineWidth = 1; ctx.stroke();
  }
  const rg = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
  rg.addColorStop(0, "rgba(80,60,40,0.05)"); rg.addColorStop(1, "transparent");
  ctx.fillStyle = rg; ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(canvas);
  texCache.head = t; return t;
}

function getCymbalTexture(type) {
  const key = `cym_${type}`;
  if (texCache[key]) return texCache[key];
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");

  const baseColor = type === "china" ? "#9B7A28" : "#C8A832";
  const darkColor = type === "china" ? "#6B4E14" : "#8B7020";

  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, size, size);
  // Lathe rings
  for (let r = 6; r < size/2; r += type === "hihat" ? 5 : 7) {
    ctx.beginPath(); ctx.arc(size/2, size/2, r, 0, Math.PI*2);
    const alpha = 0.05 + Math.random()*0.12;
    ctx.strokeStyle = `rgba(0,0,0,${alpha})`; ctx.lineWidth = 1+Math.random()*1.2; ctx.stroke();
    // Bright ring between
    ctx.beginPath(); ctx.arc(size/2, size/2, r+1.5, 0, Math.PI*2);
    ctx.strokeStyle = `rgba(255,255,255,${alpha*0.6})`; ctx.lineWidth = 0.5; ctx.stroke();
  }
  // Bell
  const bell = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size*0.12);
  bell.addColorStop(0, "rgba(255,255,255,0.25)"); bell.addColorStop(1, "transparent");
  ctx.fillStyle = bell; ctx.fillRect(0, 0, size, size);

  const t = new THREE.CanvasTexture(canvas);
  texCache[key] = t; return t;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GEOMETRY BUILDERS
// ═══════════════════════════════════════════════════════════════════════════════

const S = 0.042; // scale factor: 1 inch → scene units

function makeDrum(piece, shellMat, hwMat, headTex, envMap) {
  const r = (piece.d / 2) * S;
  const h = piece.h * S;
  const isBass  = piece.role === "bass";
  const isFloor = piece.role === "floor";
  const HT = 0.013;
  const g = new THREE.Group();

  const shadow = m => { m.castShadow = true; m.receiveShadow = true; return m; };

  // Shell
  const shellGeo = new THREE.CylinderGeometry(r, r, h, 56, 1, true);
  g.add(shadow(new THREE.Mesh(shellGeo, shellMat)));

  // Inner shell (visible through open ends)
  const innerMat = shellMat.clone();
  innerMat.side = THREE.BackSide;
  const innerShell = new THREE.Mesh(shellGeo.clone(), innerMat);
  innerShell.scale.set(0.97, 1, 0.97);
  g.add(innerShell);

  // Heads
  const headMat = new THREE.MeshStandardMaterial({
    map: headTex, roughness: 0.94, metalness: 0.0, envMap, envMapIntensity: 0.15,
  });
  [-1, 1].forEach(side => {
    const hd = shadow(new THREE.Mesh(new THREE.CircleGeometry(r*0.993, 56), headMat.clone()));
    hd.rotation.x = side === 1 ? -Math.PI/2 : Math.PI/2;
    hd.position.y = side * (h/2 + 0.001);
    g.add(hd);
  });

  // Hoops
  const hoopMat = hwMat.clone();
  [-1, 1].forEach(side => {
    const hoop = shadow(new THREE.Mesh(new THREE.TorusGeometry(r + HT*0.55, HT, 12, 56), hoopMat));
    hoop.rotation.x = Math.PI/2;
    hoop.position.y = side * (h/2 + HT*0.5);
    g.add(hoop);
  });

  // Lugs
  const lugCount = piece.d >= 22 ? 12 : piece.d >= 18 ? 10 : piece.d >= 13 ? 8 : 6;
  const lugH = isBass ? 0.10 : 0.068;
  const lugGeo = new THREE.BoxGeometry(0.024, lugH, 0.016);
  // rounded lug cap
  const capGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.014, 12);

  for (let i = 0; i < lugCount; i++) {
    const angle = (i / lugCount) * Math.PI * 2;
    const lx = Math.sin(angle), lz = Math.cos(angle);
    const lugR = r + 0.018;

    const lug = shadow(new THREE.Mesh(lugGeo, hwMat));
    lug.position.set(lx*lugR, 0, lz*lugR);
    lug.rotation.y = -angle;
    g.add(lug);

    if (!isBass) {
      [-1,1].forEach(s => {
        const cap = shadow(new THREE.Mesh(capGeo, hwMat));
        const capR = r + 0.022;
        cap.position.set(lx*capR, s*(h*0.34), lz*capR);
        cap.rotation.z = Math.PI/2; cap.rotation.y = -angle;
        g.add(cap);
        // Tension rod (thin cylinder)
        const rodGeo = new THREE.CylinderGeometry(0.003, 0.003, h*0.15, 6);
        const rod = new THREE.Mesh(rodGeo, hwMat);
        rod.position.set(lx*(r+0.025), s*(h*0.42), lz*(r+0.025));
        rod.rotation.y = -angle;
        g.add(rod);
      });
    }
  }

  // Floor tom legs
  if (isFloor) {
    const legGeo = new THREE.CylinderGeometry(0.006, 0.005, 0.38, 8);
    const footGeo = new THREE.CylinderGeometry(0.014, 0.016, 0.025, 12);
    const bracketGeo = new THREE.BoxGeometry(0.04, 0.03, 0.04);
    [-1, 1, 0.2].forEach((side, idx) => {
      const legAngle = (idx / 3) * Math.PI * 2 + Math.PI * 0.5;
      const lx2 = Math.sin(legAngle)*r*0.9, lz2 = Math.cos(legAngle)*r*0.9;
      const leg = shadow(new THREE.Mesh(legGeo, hwMat));
      leg.position.set(lx2, -(h/2 + 0.19), lz2);
      leg.rotation.x = 0.12; leg.rotation.z = -legAngle*0.08;
      g.add(leg);
      const foot = shadow(new THREE.Mesh(footGeo, hwMat));
      foot.position.set(lx2*1.05, -(h/2 + 0.36), lz2*1.05);
      g.add(foot);
      const bracket = shadow(new THREE.Mesh(bracketGeo, hwMat));
      bracket.position.set(lx2*0.92, -(h/2 - 0.02), lz2*0.92);
      g.add(bracket);
    });
  }

  // Bass drum spurs
  if (isBass) {
    [-1,1].forEach(side => {
      const spurGeo = new THREE.CylinderGeometry(0.005, 0.004, 0.42, 8);
      const tipGeo  = new THREE.SphereGeometry(0.012, 10, 10);
      const spur = shadow(new THREE.Mesh(spurGeo, hwMat));
      spur.rotation.z = side * 0.5;
      spur.position.set(side*0.52, -0.22, -0.15);
      g.add(spur);
      const tip = shadow(new THREE.Mesh(tipGeo, hwMat));
      tip.position.set(side*(0.52 + Math.sin(0.5)*0.2), -0.42, -0.15);
      g.add(tip);
    });
  }

  return g;
}

function makeCymbal(def, hwMat, envMap) {
  const r = (def.d / 2) * S * 1.05;
  const g = new THREE.Group();
  const shadow = m => { m.castShadow = true; m.receiveShadow = true; return m; };

  const cTex = getCymbalTexture(def.type);
  const cymMat = new THREE.MeshStandardMaterial({
    map: cTex, roughness: def.type === "china" ? 0.38 : 0.20,
    metalness: 0.92, envMap, envMapIntensity: 1.6,
    color: def.type === "china" ? "#B89030" : "#D4B040",
  });

  const bellR  = r * 0.16;
  const bellH  = r * 0.14;

  if (def.type === "china") {
    // China: upturn edges
    const profile = [];
    const segs = 32;
    for (let i = 0; i <= segs; i++) {
      const t = i/segs;
      const cr = t * r;
      let cy = 0;
      if (t < 0.15)       cy = bellH * (1 - t/0.15);
      else if (t > 0.75)  cy = (t-0.75)/0.25 * r * 0.18;
      else                cy = -r * 0.03 * Math.sin(t * Math.PI);
      profile.push(new THREE.Vector2(cr, cy));
    }
    const latheGeo = new THREE.LatheGeometry(profile, 56);
    g.add(shadow(new THREE.Mesh(latheGeo, cymMat)));
    // Edge upturn tips
    const tipGeo = new THREE.TorusGeometry(r*0.98, r*0.015, 6, 56, Math.PI*2);
    const tip = shadow(new THREE.Mesh(tipGeo, cymMat));
    tip.rotation.x = Math.PI/2; tip.position.y = r*0.17;
    g.add(tip);
  } else if (def.type === "hihat") {
    // Hi-hat: two cymbals slightly open
    const mkHat = (yOff) => {
      const profile = [];
      for (let i = 0; i <= 32; i++) {
        const t = i/32;
        const cr = t*r;
        let cy = bellH*(1-Math.min(t/0.15,1)) - r*0.025*Math.sin(t*Math.PI);
        profile.push(new THREE.Vector2(cr, cy));
      }
      const geo = new THREE.LatheGeometry(profile, 48);
      const m = shadow(new THREE.Mesh(geo, cymMat.clone()));
      m.position.y = yOff;
      return m;
    };
    g.add(mkHat(0.008));
    g.add(mkHat(-0.038));
    // Hihat stand rod
    const rodGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.72, 8);
    const rod = new THREE.Mesh(rodGeo, hwMat);
    rod.position.y = -0.38;
    g.add(rod);
    // Base tripod
    for (let i = 0; i < 3; i++) {
      const a = (i/3)*Math.PI*2;
      const legGeo = new THREE.CylinderGeometry(0.005, 0.004, 0.30, 8);
      const leg = new THREE.Mesh(legGeo, hwMat);
      leg.position.set(Math.sin(a)*0.2, -0.73, Math.cos(a)*0.2);
      leg.rotation.z = Math.sin(a)*0.5; leg.rotation.x = Math.cos(a)*0.5;
      g.add(leg);
    }
  } else {
    // Standard bow cymbal (crash/ride)
    const profile = [];
    const segs = 32;
    for (let i = 0; i <= segs; i++) {
      const t = i/segs;
      const cr = t*r;
      let cy = 0;
      if (t < 0.15)      cy = bellH*(1-t/0.15);
      else if (t < 0.5)  cy = -r*0.03*(t-0.15)/0.35;
      else               cy = -r*0.03 - r*0.04*(t-0.5)/0.5;
      profile.push(new THREE.Vector2(cr, cy));
    }
    const latheGeo = new THREE.LatheGeometry(profile, 56);
    g.add(shadow(new THREE.Mesh(latheGeo, cymMat)));
  }

  // Stand arm
  if (def.type !== "hihat") {
    const armGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.5, 8);
    const arm = new THREE.Mesh(armGeo, hwMat);
    arm.position.y = -0.26; arm.rotation.z = 0.10;
    g.add(arm);
    const baseGeo = new THREE.CylinderGeometry(0.007, 0.006, 0.55, 8);
    const base = new THREE.Mesh(baseGeo, hwMat);
    base.position.set(0.06, -0.55, 0);
    g.add(base);
    for (let i = 0; i < 3; i++) {
      const a = (i/3)*Math.PI*2;
      const lGeo = new THREE.CylinderGeometry(0.005, 0.004, 0.28, 8);
      const leg = new THREE.Mesh(lGeo, hwMat);
      leg.position.set(Math.sin(a)*0.16, -0.82, Math.cos(a)*0.16);
      leg.rotation.z = Math.sin(a)*0.45; leg.rotation.x = Math.cos(a)*0.45;
      g.add(leg);
    }
  }

  return g;
}

function makeStool() {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: "#222", roughness: 0.28, metalness: 0.90 });
  const seatMat = new THREE.MeshStandardMaterial({ color: "#1A1A1A", roughness: 0.88, metalness: 0.0 });
  const shadow = m => { m.castShadow = true; m.receiveShadow = true; return m; };

  // Seat disc
  const seat = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 32), seatMat));
  seat.position.y = 0.06;
  g.add(seat);
  // Central post
  const post = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 12), legMat));
  post.position.y = -0.24;
  g.add(post);
  // Tripod
  for (let i = 0; i < 3; i++) {
    const a = (i/3)*Math.PI*2;
    const legGeo = new THREE.CylinderGeometry(0.007, 0.006, 0.44, 10);
    const leg = shadow(new THREE.Mesh(legGeo, legMat));
    leg.position.set(Math.sin(a)*0.26, -0.5, Math.cos(a)*0.26);
    leg.rotation.z = Math.sin(a)*0.35; leg.rotation.x = Math.cos(a)*0.35;
    g.add(leg);
    const foot = shadow(new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), seatMat));
    foot.position.set(Math.sin(a)*0.42, -0.70, Math.cos(a)*0.42);
    g.add(foot);
  }

  g.position.set(-1.35, 0.60, 0.78);
  return g;
}

// ═══════════════════════════════════════════════════════════════════════════════
// SCENE GRAPH ASSEMBLER
// ═══════════════════════════════════════════════════════════════════════════════

function assembleKit(kitId, finish, hw, envMap) {
  const kitDef    = CONFIG.kits[kitId];
  const cymDefs   = CONFIG.cymbals[kitId];
  const fDef      = CONFIG.finishes[finish];
  const hDef      = CONFIG.hardware[hw];

  const woodTex = getWoodTexture(finish);
  woodTex.repeat.set(2.5, 1.0);

  const shellMat = new THREE.MeshStandardMaterial({
    map: woodTex, roughness: fDef.roughness, metalness: fDef.metalness,
    envMap, envMapIntensity: fDef.category === "wrap" ? 0.8 : fDef.category === "lacquer" ? 1.2 : 0.45,
  });

  const hwMat = new THREE.MeshStandardMaterial({
    color: hDef.color, roughness: hDef.roughness, metalness: hDef.metalness,
    envMap, envMapIntensity: 2.2,
  });

  const headTex = getDrumheadTexture();
  const group = new THREE.Group();

  // Drums
  kitDef.pieces.forEach(piece => {
    const drum = makeDrum(piece, shellMat, hwMat, headTex, envMap);
    drum.position.set(...piece.pos);
    drum.rotation.set(...piece.rot);
    group.add(drum);
  });

  // Cymbals
  cymDefs.forEach(def => {
    const cym = makeCymbal(def, hwMat, envMap);
    cym.position.set(...def.pos);
    cym.rotation.z = def.tilt;
    group.add(cym);
  });

  // Stool
  group.add(makeStool());

  return group;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

const STEPS = ["Kit", "Finish", "Hardware"];

export default function DrumConfigurator() {
  const mountRef  = useRef(null);
  const engRef    = useRef({});
  const mRef      = useRef({ down: false, prevX: 0, prevY: 0, theta: 0.42, phi: 0.26 });
  const frameRef  = useRef(null);

  const [ready,  setReady]  = useState(false);
  const [step,   setStep]   = useState(0);
  const [finish, setFinish] = useState("maple_natural");
  const [hw,     setHw]     = useState("chrome");
  const [kitId,  setKitId]  = useState("5pc");
  const [hover,  setHover]  = useState(null);
  const [zoom,   setZoom]   = useState(3.9);

  // ── Init Three.js ──────────────────────────────────────────────────────────
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.scene.background);
    scene.fog = new THREE.FogExp2(CONFIG.scene.fog.color, CONFIG.scene.fog.density);

    // Build IBL environment
    const envMap = buildStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(40, el.clientWidth/el.clientHeight, 0.01, 100);

    // Build lights from config
    CONFIG.lights.forEach(ld => {
      if (ld.type === "ambient") {
        scene.add(new THREE.AmbientLight(ld.color, ld.intensity));
      } else if (ld.type === "directional") {
        const l = new THREE.DirectionalLight(ld.color, ld.intensity);
        l.position.set(...ld.pos);
        if (ld.shadow) {
          l.castShadow = true;
          l.shadow.mapSize.set(2048, 2048);
          l.shadow.camera.near = 0.1; l.shadow.camera.far = 20;
          l.shadow.camera.left = l.shadow.camera.bottom = -4;
          l.shadow.camera.right = l.shadow.camera.top  = 4;
          l.shadow.bias = -0.001;
        }
        scene.add(l);
      } else if (ld.type === "point") {
        const l = new THREE.PointLight(ld.color, ld.intensity, ld.decay);
        l.position.set(...ld.pos);
        scene.add(l);
      } else if (ld.type === "spot") {
        const l = new THREE.SpotLight(ld.color, ld.intensity);
        l.position.set(...ld.pos);
        l.target.position.set(...ld.target);
        l.angle = ld.angle; l.penumbra = ld.penumbra;
        scene.add(l); scene.add(l.target);
      }
    });

    // Ground
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: 0.50 })
    );
    floor.rotation.x = -Math.PI/2; floor.position.y = -0.28; floor.receiveShadow = true;
    scene.add(floor);

    // Glow disc
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(2.2, 64),
      new THREE.MeshBasicMaterial({ color:"#161616", transparent:true, opacity:0.7 })
    );
    glow.rotation.x = -Math.PI/2; glow.position.y = -0.27;
    scene.add(glow);

    const drumGroup = new THREE.Group();
    scene.add(drumGroup);

    engRef.current = { renderer, scene, camera, drumGroup, envMap };

    // Mouse / touch orbit
    const m = mRef.current;
    const onDown = e => { m.down = true; m.prevX = e.clientX; m.prevY = e.clientY; };
    const onMove = e => {
      if (!m.down) return;
      m.theta -= (e.clientX - m.prevX) * 0.005;
      m.phi = Math.max(0.06, Math.min(1.18, m.phi - (e.clientY - m.prevY)*0.005));
      m.prevX = e.clientX; m.prevY = e.clientY;
    };
    const onUp = () => { m.down = false; };
    const onTouch = e => {
      if (e.touches.length !== 1) return;
      if (e.type==="touchstart")   { m.down=true; m.prevX=e.touches[0].clientX; m.prevY=e.touches[0].clientY; }
      else if (e.type==="touchmove" && m.down) {
        m.theta -= (e.touches[0].clientX - m.prevX)*0.005;
        m.phi = Math.max(0.06, Math.min(1.18, m.phi - (e.touches[0].clientY - m.prevY)*0.005));
        m.prevX = e.touches[0].clientX; m.prevY = e.touches[0].clientY;
      } else m.down = false;
    };
    const onWheel = e => setZoom(z => Math.max(2.0, Math.min(6.5, z + e.deltaY*0.004)));

    renderer.domElement.addEventListener("mousedown", onDown);
    renderer.domElement.addEventListener("wheel",     onWheel, { passive:true });
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup",   onUp);
    renderer.domElement.addEventListener("touchstart", onTouch, { passive:true });
    window.addEventListener("touchmove",  onTouch, { passive:true });
    window.addEventListener("touchend",   onUp);

    const onResize = () => {
      camera.aspect = el.clientWidth/el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener("resize", onResize);

    const target = new THREE.Vector3(...CONFIG.scene.camera.target);
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      if (!m.down) m.theta += 0.0015;
      const rad = engRef.current.orbitRadius || 3.9;
      camera.position.set(
        target.x + rad * Math.sin(m.theta) * Math.cos(m.phi),
        target.y + rad * Math.sin(m.phi),
        target.z + rad * Math.cos(m.theta) * Math.cos(m.phi)
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
    };
    animate();
    setReady(true);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize",     onResize);
      window.removeEventListener("mousemove",  onMove);
      window.removeEventListener("mouseup",    onUp);
      window.removeEventListener("touchmove",  onTouch);
      window.removeEventListener("touchend",   onUp);
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  // Sync zoom
  useEffect(() => { engRef.current.orbitRadius = zoom; }, [zoom]);

  // ── Rebuild kit ────────────────────────────────────────────────────────────
  const rebuild = useCallback(() => {
    const { drumGroup, envMap } = engRef.current;
    if (!drumGroup || !envMap) return;
    while (drumGroup.children.length) drumGroup.remove(drumGroup.children[0]);
    drumGroup.add(assembleKit(kitId, finish, hw, envMap));
  }, [kitId, finish, hw]);

  useEffect(() => { if (ready) rebuild(); }, [ready, rebuild]);

  // ── Sidebar panels ─────────────────────────────────────────────────────────
  const renderPanel = () => {
    if (step === 0) return (
      <div style={css.panel}>
        <PanelHeader title="Kit Configuration" sub="Choose your drum layout" />
        {Object.entries(CONFIG.kits).map(([id, k]) => (
          <button key={id}
            style={{...css.kitRow, ...(kitId===id ? css.kitRowActive : {})}}
            onClick={() => setKitId(id)}>
            <div>
              <div style={css.kitName}>{k.label}</div>
              <div style={{...css.kitDesc, ...(kitId===id?{color:"#C8A832"}:{})}}>{k.desc}</div>
            </div>
            <div style={{...css.radio, ...(kitId===id?css.radioActive:{})}}>
              {kitId===id && <div style={css.radioDot}/>}
            </div>
          </button>
        ))}
      </div>
    );

    if (step === 1) return (
      <div style={css.panel}>
        <PanelHeader title="Shell Finish" sub="Select your wrap or lacquer" />
        <div style={css.swatchGrid}>
          {Object.entries(CONFIG.finishes).map(([id, f]) => (
            <button key={id}
              style={{...css.swatch, ...(finish===id?css.swatchActive:{})}}
              onClick={() => setFinish(id)}
              onMouseEnter={() => setHover(id)}
              onMouseLeave={() => setHover(null)}>
              <div style={{
                ...css.swatchDot,
                background: `linear-gradient(145deg, ${f.base} 20%, ${f.grain} 100%)`,
                boxShadow: finish===id
                  ? `0 0 0 2px #C8A832, 0 4px 12px ${f.base}55`
                  : hover===id ? `0 4px 16px ${f.base}44` : "none",
                transform: hover===id || finish===id ? "scale(1.08)" : "scale(1)",
              }} />
              <span style={{...css.swatchLabel, ...(finish===id?{color:"#C8A832"}:{})}}>{f.name}</span>
              <span style={css.catTag}>{f.category}</span>
            </button>
          ))}
        </div>
      </div>
    );

    if (step === 2) return (
      <div style={css.panel}>
        <PanelHeader title="Hardware Finish" sub="Lugs, hoops & stands" />
        <div style={css.hwGrid}>
          {Object.entries(CONFIG.hardware).map(([id, h]) => (
            <button key={id}
              style={{...css.hwCard, ...(hw===id?css.hwCardActive:{})}}
              onClick={() => setHw(id)}
              onMouseEnter={() => setHover(id)}
              onMouseLeave={() => setHover(null)}>
              <div style={{
                ...css.hwOrb,
                background: h.color,
                boxShadow: h.metalness > 0.95
                  ? `inset -3px -3px 6px rgba(0,0,0,0.55), inset 3px 3px 6px rgba(255,255,255,0.40), 0 0 0 ${hw===id?"2px #C8A832":"1px #2A2A2A"}`
                  : `inset -2px -2px 5px rgba(0,0,0,0.60), 0 0 0 ${hw===id?"2px #C8A832":"1px #2A2A2A"}`,
                transform: hover===id || hw===id ? "scale(1.1)" : "scale(1)",
              }} />
              <span style={{...css.hwLabel, ...(hw===id?{color:"#C8A832"}:{})}}>{h.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={css.root}>
      <style>{GLOBAL_CSS}</style>

      {/* VIEWPORT */}
      <div ref={mountRef} style={css.viewport}>
        <div style={css.vignette} />

        {/* Top bar */}
        <div style={css.topbar}>
          <div style={css.brand}>
            <div style={css.brandDot} />
            DRUM CONFIGURATOR
          </div>
          <div style={css.topMeta}>THREE.JS · WebGL · IBL · PBR</div>
        </div>

        {/* Zoom controls */}
        <div style={css.zoomControls}>
          <button style={css.zoomBtn} onClick={() => setZoom(z => Math.max(2.0, z-0.4))}>+</button>
          <div style={css.zoomTrack}>
            <div style={{...css.zoomThumb, top: `${((zoom-2)/(6.5-2))*100}%`}} />
          </div>
          <button style={css.zoomBtn} onClick={() => setZoom(z => Math.min(6.5, z+0.4))}>−</button>
        </div>

        {/* Orbit hint */}
        <div style={css.hint}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" style={{opacity:0.22}}>
            <circle cx="9" cy="9" r="8" stroke="white" strokeWidth="1"/>
            <path d="M9 4 L9 14 M4 9 L14 9" stroke="white" strokeWidth="0.8"/>
          </svg>
          <span style={{fontSize:9,letterSpacing:"0.2em",color:"rgba(255,255,255,0.18)"}}>DRAG · SCROLL</span>
        </div>
      </div>

      {/* SIDEBAR */}
      <aside style={css.sidebar}>

        {/* Steps */}
        <div style={css.stepRow}>
          {STEPS.map((s,i) => (
            <button key={i} style={{...css.stepBtn, ...(step===i?css.stepBtnActive:{})}} onClick={() => setStep(i)}>
              <div style={{...css.stepNum, ...(step===i?css.stepNumActive:{})}}>
                {i < step ? <span style={{fontSize:10}}>✓</span> : i+1}
              </div>
              <span style={{...css.stepLabel, ...(step===i?{color:"#EEEBE4"}:{})}}>{s}</span>
            </button>
          ))}
        </div>
        <div style={css.stepLine}>
          <div style={{...css.stepLineInner, width:`${(step/(STEPS.length-1))*100}%`}} />
        </div>

        {/* Panel area */}
        <div style={{flex:1, overflow:"auto"}}>
          {renderPanel()}
        </div>

        {/* Nav */}
        <div style={css.navRow}>
          <button style={{...css.navBtn, opacity: step===0?0.25:1}} disabled={step===0} onClick={() => setStep(s=>s-1)}>
            ← Back
          </button>
          {step < STEPS.length-1
            ? <button style={css.navBtnPrimary} onClick={() => setStep(s=>s+1)}>
                Next →
              </button>
            : <button style={{...css.navBtnPrimary, background:"#C8A832"}}>
                Save Build ↗
              </button>
          }
        </div>

        {/* Summary bar */}
        <div style={css.summaryBar}>
          <Chip label="Kit"      value={CONFIG.kits[kitId].label} />
          <Chip label="Finish"   value={CONFIG.finishes[finish].name} />
          <Chip label="Hardware" value={CONFIG.hardware[hw].name} />
        </div>
      </aside>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function PanelHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ fontFamily:"'Cormorant Garamond',serif", fontSize:22, fontWeight:300, color:"#EEEBE4", lineHeight:1.2, marginBottom:6 }}>{title}</div>
      <div style={{ fontSize:10, color:"#333", letterSpacing:"0.10em" }}>{sub}</div>
    </div>
  );
}
function Chip({ label, value }) {
  return (
    <div style={{ flex:1 }}>
      <div style={{ fontSize:8.5, color:"#2A2A2A", letterSpacing:"0.18em", marginBottom:3, textTransform:"uppercase" }}>{label}</div>
      <div style={{ fontSize:9.5, color:"#C8A832", lineHeight:1.3 }}>{value}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════════

const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500&family=Cormorant+Garamond:wght@300;400;600&display=swap');
* { box-sizing: border-box; margin: 0; padding: 0; }
button { font-family: inherit; border: none; background: none; cursor: pointer; }
::-webkit-scrollbar { width: 3px; }
::-webkit-scrollbar-track { background: #0c0c0c; }
::-webkit-scrollbar-thumb { background: #222; border-radius:2px; }
`;

const css = {
  root: {
    display:"flex", width:"100%", height:"100vh",
    background:"#060606", fontFamily:"'DM Sans',sans-serif", overflow:"hidden",
    color:"#888",
  },
  viewport: {
    flex:1, position:"relative", cursor:"grab", userSelect:"none", minWidth:0,
  },
  vignette: {
    position:"absolute", inset:0, pointerEvents:"none", zIndex:1,
    background:"radial-gradient(ellipse 78% 72% at 50% 52%, transparent 30%, rgba(0,0,0,0.88) 100%)",
  },
  topbar: {
    position:"absolute", top:0, left:0, right:0, zIndex:2,
    padding:"18px 24px", display:"flex", justifyContent:"space-between", alignItems:"center",
    background:"linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)",
  },
  brand: {
    display:"flex", alignItems:"center", gap:8,
    fontSize:10, letterSpacing:"0.28em", color:"rgba(255,255,255,0.28)", fontWeight:400,
  },
  brandDot: {
    width:6, height:6, borderRadius:"50%", background:"#C8A832",
  },
  topMeta: {
    fontSize:8.5, letterSpacing:"0.2em", color:"rgba(255,255,255,0.12)",
  },
  zoomControls: {
    position:"absolute", right:20, top:"50%", transform:"translateY(-50%)",
    zIndex:2, display:"flex", flexDirection:"column", alignItems:"center", gap:8,
  },
  zoomBtn: {
    width:26, height:26, borderRadius:3,
    border:"1px solid rgba(255,255,255,0.08)", color:"rgba(255,255,255,0.30)",
    fontSize:14, display:"flex", alignItems:"center", justifyContent:"center",
    transition:"all 0.15s", lineHeight:1,
  },
  zoomTrack: {
    width:2, height:60, background:"rgba(255,255,255,0.06)", borderRadius:1, position:"relative",
  },
  zoomThumb: {
    position:"absolute", left:-2, width:6, height:6, borderRadius:"50%",
    background:"#C8A832", transform:"translateY(-50%)",
  },
  hint: {
    position:"absolute", bottom:20, left:"50%", transform:"translateX(-50%)",
    zIndex:2, display:"flex", alignItems:"center", gap:8,
  },
  sidebar: {
    width:296, background:"#0A0A0A", borderLeft:"1px solid rgba(255,255,255,0.04)",
    display:"flex", flexDirection:"column", padding:"24px 20px 16px",
    gap:0, overflow:"hidden",
  },
  stepRow: {
    display:"flex", gap:4, marginBottom:8,
  },
  stepBtn: {
    flex:1, display:"flex", alignItems:"center", gap:7, padding:"7px 6px",
    borderRadius:3, transition:"all 0.18s", opacity:0.45,
  },
  stepBtnActive: { opacity:1 },
  stepNum: {
    width:20, height:20, borderRadius:"50%",
    border:"1px solid #2A2A2A", display:"flex", alignItems:"center", justifyContent:"center",
    fontSize:9, color:"#444", flexShrink:0, transition:"all 0.18s",
  },
  stepNumActive: { border:"1px solid #C8A832", color:"#C8A832" },
  stepLabel: { fontSize:10, color:"#2A2A2A", letterSpacing:"0.08em", transition:"color 0.18s" },
  stepLine: {
    height:1, background:"#161616", borderRadius:1, marginBottom:22, position:"relative",
  },
  stepLineInner: {
    position:"absolute", top:0, left:0, height:"100%", background:"#C8A832",
    borderRadius:1, transition:"width 0.4s ease",
  },
  panel: { paddingRight:2 },
  kitRow: {
    width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center",
    padding:"12px 14px", borderRadius:4, marginBottom:7,
    border:"1px solid #181818", background:"transparent", textAlign:"left",
    transition:"all 0.18s",
  },
  kitRowActive: { border:"1px solid #C8A832", background:"rgba(200,168,50,0.06)" },
  kitName: { fontSize:12, fontWeight:500, color:"#888", marginBottom:3 },
  kitDesc: { fontSize:10, color:"#2E2E2E", letterSpacing:"0.02em" },
  radio: {
    width:16, height:16, borderRadius:"50%", border:"1px solid #2A2A2A",
    display:"flex", alignItems:"center", justifyContent:"center",
    flexShrink:0, transition:"border-color 0.18s",
  },
  radioActive: { borderColor:"#C8A832" },
  radioDot: { width:6, height:6, borderRadius:"50%", background:"#C8A832" },
  swatchGrid: {
    display:"grid", gridTemplateColumns:"1fr 1fr", gap:8,
  },
  swatch: {
    padding:"12px 8px 10px", borderRadius:4, cursor:"pointer",
    border:"1px solid #181818", display:"flex", flexDirection:"column",
    alignItems:"center", gap:7, background:"transparent", transition:"border 0.18s",
  },
  swatchActive: { border:"1px solid #C8A832", background:"rgba(200,168,50,0.04)" },
  swatchDot: {
    width:34, height:34, borderRadius:"50%", transition:"all 0.22s",
  },
  swatchLabel: { fontSize:9, color:"#3A3A3A", letterSpacing:"0.04em", textAlign:"center", transition:"color 0.18s" },
  catTag: { fontSize:8, color:"#242424", textTransform:"uppercase", letterSpacing:"0.14em" },
  hwGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 },
  hwCard: {
    padding:"14px 8px 12px", borderRadius:4,
    border:"1px solid #181818", display:"flex", flexDirection:"column",
    alignItems:"center", gap:9, background:"transparent", transition:"border 0.18s",
  },
  hwCardActive: { border:"1px solid #C8A832", background:"rgba(200,168,50,0.04)" },
  hwOrb: { width:36, height:36, borderRadius:"50%", transition:"all 0.22s" },
  hwLabel: { fontSize:9.5, color:"#333", letterSpacing:"0.04em", textAlign:"center", transition:"color 0.18s" },
  navRow: {
    display:"flex", gap:8, paddingTop:14, paddingBottom:10,
    borderTop:"1px solid #141414", marginTop:10,
  },
  navBtn: {
    flex:1, padding:"10px", border:"1px solid #1E1E1E", borderRadius:3,
    fontSize:11, color:"#444", letterSpacing:"0.06em", transition:"all 0.18s",
  },
  navBtnPrimary: {
    flex:2, padding:"10px", background:"#1A1A1A", border:"1px solid #303030",
    borderRadius:3, fontSize:11, color:"#EEEBE4", letterSpacing:"0.08em", transition:"all 0.18s",
  },
  summaryBar: {
    paddingTop:12, borderTop:"1px solid #111",
    display:"flex", gap:10,
  },
};
