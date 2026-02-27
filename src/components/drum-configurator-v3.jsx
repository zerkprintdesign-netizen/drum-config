/**
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │  DRUM CONFIGURATOR v3                                                   │
 * │  GLB Model Loading · DRACOLoader · Asset Manager · Procedural Fallback │
 * │  Three.js + React                                                       │
 * └─────────────────────────────────────────────────────────────────────────┘
 *
 * SETUP INSTRUCTIONS:
 * ─────────────────────────────────────────────────────────────────────────
 * npm install three
 *
 * Copy Draco decoder files from node_modules/three/examples/jsm/libs/draco/
 * into your public/draco/ folder:
 *   public/draco/draco_decoder.wasm
 *   public/draco/draco_decoder.js
 *   public/draco/draco_wasm_wrapper.js
 *
 * Place your GLB exports at:
 *   public/models/shells/shell_bd_22x18.glb
 *   public/models/hardware/lug_single.glb
 *   ... (see blender-export-guide.md and assets-manifest.json)
 *
 * Without GLB files, ALL components fall back to procedural geometry
 * automatically. You will see a "[PROC]" badge on the screen.
 */

import { useState, useEffect, useRef, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader }  from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

// ═══════════════════════════════════════════════════════════════════════════════
// ASSET MANIFEST  (would normally be fetched from /assets-manifest.json)
// ═══════════════════════════════════════════════════════════════════════════════

const MANIFEST = {
  basePath: "/models/",
  dracoPath: "/draco/",

  // Material slot identifiers (matched by mesh material name in GLB)
  slots: {
    shell:    "Mat_Shell",
    hardware: "Mat_Hardware",
    head:     "Mat_Head",
    cymbal:   "Mat_Cymbal",
  },

  // Keyed by component ID — maps to GLB file
  models: {
    // Shells
    "shell_bd_22_18":    "shells/shell_bd_22x18.glb",
    "shell_bd_20_18":    "shells/shell_bd_20x18.glb",
    "shell_snare_14_65": "shells/shell_snare_14x65.glb",
    "shell_tom_10_8":    "shells/shell_tom_10x8.glb",
    "shell_tom_12_9":    "shells/shell_tom_12x9.glb",
    "shell_tom_13_10":   "shells/shell_tom_13x10.glb",
    "shell_ft_14_14":    "shells/shell_ft_14x14.glb",
    "shell_ft_16_16":    "shells/shell_ft_16x16.glb",
    // Hardware
    "lug_single":        "hardware/lug_single.glb",
    "lug_double":        "hardware/lug_double.glb",
    "lug_bass":          "hardware/lug_bass.glb",
    "hoop_10":           "hardware/hoop_10.glb",
    "hoop_12":           "hardware/hoop_12.glb",
    "hoop_13":           "hardware/hoop_13.glb",
    "hoop_14":           "hardware/hoop_14.glb",
    "hoop_16":           "hardware/hoop_16.glb",
    "hoop_bass_22":      "hardware/hoop_bass_22.glb",
    "tension_rod":       "hardware/tension_rod.glb",
    "snare_strainer":    "hardware/snare_strainer.glb",
    "ft_leg":            "hardware/ft_leg.glb",
    "bd_spur_l":         "hardware/bd_spur_left.glb",
    "bd_spur_r":         "hardware/bd_spur_right.glb",
    // Heads
    "head_10_batter":    "heads/head_10_batter.glb",
    "head_12_batter":    "heads/head_12_batter.glb",
    "head_14_batter":    "heads/head_14_batter.glb",
    "head_14_reso":      "heads/head_14_reso.glb",
    "head_16_batter":    "heads/head_16_batter.glb",
    "head_22_batter":    "heads/head_22_batter.glb",
    "head_22_reso":      "heads/head_22_reso.glb",
    // Cymbals
    "hihat_14":          "cymbals/hihat_14.glb",
    "crash_16":          "cymbals/crash_16.glb",
    "crash_18":          "cymbals/crash_18.glb",
    "ride_20":           "cymbals/ride_20.glb",
    "china_16":          "cymbals/china_16.glb",
    // Stands
    "hihat_stand":       "stands/hihat_stand.glb",
    "stand_crash":       "stands/cymbal_stand_crash.glb",
    "stand_ride":        "stands/cymbal_stand_ride.glb",
    "throne":            "stands/throne.glb",
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// ASSET MANAGER
// Handles: GLTFLoader + DRACOLoader setup, LRU cache, fallback flag tracking,
// progress events, and material slot injection
// ═══════════════════════════════════════════════════════════════════════════════

class AssetManager {
  constructor() {
    this._cache      = new Map();   // modelId → THREE.Group (cloned on use)
    this._failed     = new Set();   // modelId → permanent 404/parse failure
    this._pending    = new Map();   // modelId → Promise
    this._loader     = null;
    this._glbCount   = 0;
    this._procCount  = 0;
    this.onProgress  = null;        // (loaded, total) => void
  }

  /**
   * Initialise loaders. Call once after renderer exists.
   * DRACOLoader is set up with the decoder path from the manifest.
   */
  init() {
    const draco = new DRACOLoader();
    draco.setDecoderPath(MANIFEST.dracoPath);
    draco.preload(); // kick off WASM decode before first use

    this._loader = new GLTFLoader();
    this._loader.setDRACOLoader(draco);
  }

  /**
   * Returns a clone of a GLB model, or null if not available.
   * Applies material overrides to named slots.
   *
   * @param {string}   modelId       — key from MANIFEST.models
   * @param {Object}   materials     — { shell, hardware, head, cymbal } THREE.Material
   * @param {Function} onFallback    — called if GLB unavailable (for badge display)
   */
  async getModel(modelId, materials, onFallback) {
    // Already known to have failed — skip straight to fallback
    if (this._failed.has(modelId)) {
      onFallback && onFallback(modelId);
      this._procCount++;
      return null;
    }

    // Return cached clone
    if (this._cache.has(modelId)) {
      return this._applyMaterials(this._cache.get(modelId).clone(true), materials);
    }

    // Already loading — wait on same promise
    if (this._pending.has(modelId)) {
      try {
        const gltf = await this._pending.get(modelId);
        return this._applyMaterials(gltf.scene.clone(true), materials);
      } catch {
        onFallback && onFallback(modelId);
        this._procCount++;
        return null;
      }
    }

    // Start new load
    const filePath = MANIFEST.basePath + MANIFEST.models[modelId];
    if (!filePath) {
      console.warn(`[AssetManager] Unknown model ID: "${modelId}"`);
      this._failed.add(modelId);
      onFallback && onFallback(modelId);
      this._procCount++;
      return null;
    }

    const promise = new Promise((resolve, reject) => {
      this._loader.load(
        filePath,
        (gltf) => {
          this._cache.set(modelId, gltf.scene);
          this._glbCount++;
          this.onProgress && this.onProgress(this._glbCount, this._glbCount + this._pending.size);
          this._pending.delete(modelId);
          resolve(gltf);
        },
        // progress callback (bytes)
        (xhr) => {
          if (xhr.lengthComputable && this.onProgress) {
            // fine-grained byte progress per file
          }
        },
        (err) => {
          console.warn(`[AssetManager] GLB not found: "${filePath}" — using procedural fallback`);
          this._failed.add(modelId);
          this._pending.delete(modelId);
          reject(err);
        }
      );
    });

    this._pending.set(modelId, promise);

    try {
      const gltf = await promise;
      return this._applyMaterials(gltf.scene.clone(true), materials);
    } catch {
      onFallback && onFallback(modelId);
      this._procCount++;
      return null;
    }
  }

  /**
   * Preload a list of model IDs in parallel.
   * Returns { loaded, failed } counts.
   */
  async preload(modelIds, onEach) {
    const results = await Promise.allSettled(
      modelIds.map(id => this.getModel(id, {}, null))
    );
    results.forEach((r, i) => onEach && onEach(modelIds[i], r.status));
    return {
      loaded: results.filter(r => r.status === "fulfilled" && r.value).length,
      failed: results.filter(r => r.status === "rejected" || !r.value).length,
    };
  }

  /**
   * Walk the cloned scene and override materials whose name matches
   * a slot key (e.g. "Mat_Shell" → apply shellMat)
   */
  _applyMaterials(group, materials) {
    if (!materials || Object.keys(materials).length === 0) return group;

    group.traverse(child => {
      if (!child.isMesh) return;
      child.castShadow    = true;
      child.receiveShadow = true;

      const matName = child.material?.name || "";

      if (matName === MANIFEST.slots.shell   && materials.shell)    child.material = materials.shell;
      if (matName === MANIFEST.slots.hardware && materials.hardware) child.material = materials.hardware;
      if (matName === MANIFEST.slots.head    && materials.head)     child.material = materials.head;
      if (matName === MANIFEST.slots.cymbal  && materials.cymbal)   child.material = materials.cymbal;
    });

    return group;
  }

  get stats() {
    return {
      cached:    this._cache.size,
      failed:    this._failed.size,
      glbLoaded: this._glbCount,
      procUsed:  this._procCount,
    };
  }
}

// Singleton
const assets = new AssetManager();

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG — kits, finishes, hardware, cymbal layouts
// ═══════════════════════════════════════════════════════════════════════════════

const CONFIG = {
  finishes: {
    maple_natural:   { name:"Natural Maple",   base:"#C8956A", grain:"#8B5E3C", roughness:0.88, metalness:0.01, category:"wood"    },
    american_walnut: { name:"American Walnut", base:"#5C3A1E", grain:"#3B2010", roughness:0.82, metalness:0.01, category:"wood"    },
    ebony_black:     { name:"Ebony Black",     base:"#191919", grain:"#0E0E0E", roughness:0.72, metalness:0.04, category:"lacquer" },
    vintage_cherry:  { name:"Vintage Cherry",  base:"#8B2E1E", grain:"#5C1A10", roughness:0.80, metalness:0.01, category:"wood"    },
    natural_birch:   { name:"Natural Birch",   base:"#D4B896", grain:"#A8886A", roughness:0.91, metalness:0.00, category:"wood"    },
    midnight_blue:   { name:"Midnight Blue",   base:"#1A2D4A", grain:"#101E30", roughness:0.70, metalness:0.06, category:"lacquer" },
    burgundy:        { name:"Burgundy",        base:"#4A1020", grain:"#2D080E", roughness:0.68, metalness:0.05, category:"lacquer" },
    pearl_white:     { name:"Pearl White",     base:"#E8E6E0", grain:"#C8C4BB", roughness:0.65, metalness:0.08, category:"wrap"    },
  },
  hardware: {
    chrome:      { name:"Chrome",         color:"#C8C8C8", roughness:0.06, metalness:1.00 },
    gold:        { name:"Brushed Gold",   color:"#B8952C", roughness:0.22, metalness:0.96 },
    satin_black: { name:"Satin Black",    color:"#222222", roughness:0.30, metalness:0.90 },
    bronze:      { name:"Antique Bronze", color:"#7C5A2A", roughness:0.35, metalness:0.85 },
  },
  kits: {
    "3pc": {
      label:"3-Piece", desc:"BD 22″ · SD 14″ · FT 16″",
      pieces:[
        { id:"bd",  d:22, h:18, role:"bass",  pos:[ 0.00, 0.38, 0.00], rot:[0,0,Math.PI/2] },
        { id:"sn",  d:14, h:6.5,role:"snare", pos:[-0.92, 0.04, 0.44], rot:[0,0,0.08]      },
        { id:"ft1", d:16, h:16, role:"floor", pos:[ 0.92, 0.34, 0.22], rot:[0,0,0]         },
      ]
    },
    "4pc": {
      label:"4-Piece", desc:"BD 22″ · SD 14″ · TT 12″ · FT 16″",
      pieces:[
        { id:"bd",  d:22, h:18, role:"bass",  pos:[ 0.00, 0.38, 0.00], rot:[0,0,Math.PI/2] },
        { id:"sn",  d:14, h:6.5,role:"snare", pos:[-0.92, 0.04, 0.44], rot:[0,0,0.08]      },
        { id:"rt1", d:12, h:9,  role:"rack",  pos:[-0.22, 0.84,-0.08], rot:[0,0,-0.18]     },
        { id:"ft1", d:16, h:16, role:"floor", pos:[ 0.92, 0.34, 0.22], rot:[0,0,0]         },
      ]
    },
    "5pc": {
      label:"5-Piece", desc:"BD 22″ · SD 14″ · TT 10″/12″ · FT 16″",
      pieces:[
        { id:"bd",  d:22, h:18, role:"bass",  pos:[ 0.00, 0.38, 0.00], rot:[0,0,Math.PI/2] },
        { id:"sn",  d:14, h:6.5,role:"snare", pos:[-0.92, 0.04, 0.44], rot:[0,0,0.08]      },
        { id:"rt1", d:10, h:8,  role:"rack",  pos:[-0.36, 0.90,-0.06], rot:[0,0,-0.22]     },
        { id:"rt2", d:12, h:9,  role:"rack",  pos:[ 0.22, 0.82, 0.00], rot:[0,0,0.18]      },
        { id:"ft1", d:16, h:16, role:"floor", pos:[ 0.92, 0.34, 0.22], rot:[0,0,0]         },
      ]
    },
    "6pc": {
      label:"6-Piece", desc:"BD 22″ · SD 14″ · TT 10″/12″/13″ · FT 14″/16″",
      pieces:[
        { id:"bd",  d:22, h:18, role:"bass",  pos:[ 0.00, 0.38, 0.00], rot:[0,0,Math.PI/2] },
        { id:"sn",  d:14, h:6.5,role:"snare", pos:[-0.92, 0.04, 0.44], rot:[0,0,0.08]      },
        { id:"rt1", d:10, h:8,  role:"rack",  pos:[-0.46, 0.92,-0.06], rot:[0,0,-0.24]     },
        { id:"rt2", d:12, h:9,  role:"rack",  pos:[ 0.10, 0.86,-0.02], rot:[0,0,0.14]      },
        { id:"rt3", d:13, h:10, role:"rack",  pos:[ 0.58, 0.76, 0.10], rot:[0,0,0.20]      },
        { id:"ft1", d:16, h:16, role:"floor", pos:[ 1.02, 0.34, 0.22], rot:[0,0,0]         },
        { id:"ft2", d:14, h:14, role:"floor", pos:[ 1.38, 0.30, 0.36], rot:[0,0,0]         },
      ]
    },
  },
  cymbals: {
    "3pc": [
      { type:"hihat",  d:14, pos:[-1.40, 1.00,  0.10], tilt: 0.04 },
      { type:"ride",   d:20, pos:[ 1.30, 1.15, -0.10], tilt: 0.16 },
    ],
    "4pc": [
      { type:"hihat",  d:14, pos:[-1.40, 1.00,  0.10], tilt: 0.04 },
      { type:"crash",  d:16, pos:[-0.80, 1.30, -0.20], tilt: 0.18 },
      { type:"ride",   d:20, pos:[ 1.30, 1.15, -0.10], tilt: 0.16 },
    ],
    "5pc": [
      { type:"hihat",  d:14, pos:[-1.50, 1.05,  0.15], tilt: 0.04 },
      { type:"crash",  d:16, pos:[-0.80, 1.35, -0.20], tilt: 0.20 },
      { type:"crash",  d:18, pos:[ 0.90, 1.35, -0.20], tilt: 0.18 },
      { type:"ride",   d:20, pos:[ 1.50, 1.15, -0.10], tilt: 0.16 },
    ],
    "6pc": [
      { type:"hihat",  d:14, pos:[-1.60, 1.05,  0.15], tilt: 0.04 },
      { type:"crash",  d:16, pos:[-1.00, 1.40, -0.20], tilt: 0.22 },
      { type:"crash",  d:18, pos:[ 0.60, 1.40, -0.20], tilt: 0.18 },
      { type:"ride",   d:20, pos:[ 1.60, 1.20, -0.10], tilt: 0.16 },
      { type:"china",  d:16, pos:[ 1.50, 1.55,  0.50], tilt:-0.40 },
    ],
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// PROCEDURAL GEOMETRY FALLBACKS  (identical quality to v2)
// Used when a GLB file is absent or fails to load
// ═══════════════════════════════════════════════════════════════════════════════

const S = 0.042; // 1 inch → scene units
const texCache = {};

function procWoodTex(finish) {
  const key = `wood_${finish}`;
  if (texCache[key]) return texCache[key];
  const f = CONFIG.finishes[finish];
  const sz = 512;
  const cv = Object.assign(document.createElement("canvas"),{width:sz,height:sz});
  const c  = cv.getContext("2d");
  c.fillStyle = f.base; c.fillRect(0,0,sz,sz);
  if (f.category === "lacquer") {
    for (let i=0;i<100;i++){const x=Math.random()*sz;c.beginPath();c.moveTo(x,0);let px=x,py=0;while(py<sz){px+=(Math.random()-.5)*2;py+=8+Math.random()*5;c.lineTo(px,py);}c.strokeStyle=f.grain;c.lineWidth=0.3;c.globalAlpha=0.06+Math.random()*0.1;c.stroke();}
  } else if (f.category === "wrap") {
    c.globalAlpha=1;for(let i=0;i<2000;i++){const a=0.04+Math.random()*0.22;c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.arc(Math.random()*sz,Math.random()*sz,0.5+Math.random()*1.2,0,Math.PI*2);c.fill();}
  } else {
    for(let p=0;p<3;p++){for(let i=0;i<40+p*30;i++){const x=Math.random()*sz;c.beginPath();c.moveTo(x,0);let px=x,py=0;while(py<sz){px+=(Math.random()-.5)*(4+p*2);py+=5+Math.random()*5;c.lineTo(px,py);}c.strokeStyle=f.grain;c.lineWidth=0.4+Math.random()*0.9;c.globalAlpha=0.08+Math.random()*0.22;c.stroke();}}
  }
  c.globalAlpha=1;
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping;
  return (texCache[key]=t);
}

function procHeadTex() {
  if (texCache.head) return texCache.head;
  const sz=512; const cv=Object.assign(document.createElement("canvas"),{width:sz,height:sz});
  const c=cv.getContext("2d"); c.fillStyle="#EAE3D5"; c.fillRect(0,0,sz,sz);
  for(let r=18;r<sz/2;r+=26){c.beginPath();c.arc(sz/2,sz/2,r,0,Math.PI*2);c.strokeStyle="rgba(160,150,135,0.10)";c.lineWidth=1;c.stroke();}
  const rg=c.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz/2);rg.addColorStop(0,"rgba(80,60,40,0.05)");rg.addColorStop(1,"transparent");c.fillStyle=rg;c.fillRect(0,0,sz,sz);
  return (texCache.head=new THREE.CanvasTexture(cv));
}

function procCymbalTex(type) {
  const key=`cym_${type}`; if(texCache[key]) return texCache[key];
  const sz=512; const cv=Object.assign(document.createElement("canvas"),{width:sz,height:sz});
  const c=cv.getContext("2d"); const base=type==="china"?"#9B7A28":"#C8A832";
  c.fillStyle=base; c.fillRect(0,0,sz,sz);
  for(let r=6;r<sz/2;r+=7){const a=0.04+Math.random()*0.11;c.beginPath();c.arc(sz/2,sz/2,r,0,Math.PI*2);c.strokeStyle=`rgba(0,0,0,${a})`;c.lineWidth=1+Math.random()*1.2;c.stroke();}
  const bell=c.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz*0.12);bell.addColorStop(0,"rgba(255,255,255,0.22)");bell.addColorStop(1,"transparent");c.fillStyle=bell;c.fillRect(0,0,sz,sz);
  return (texCache[key]=new THREE.CanvasTexture(cv));
}

function procDrum(piece, shellMat, hwMat, headTex, envMap) {
  const r=(piece.d/2)*S, h=piece.h*S, isBass=piece.role==="bass", isFloor=piece.role==="floor";
  const HT=0.013, g=new THREE.Group();
  const sh=m=>{m.castShadow=true;m.receiveShadow=true;return m;};

  g.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,56,1,true),shellMat)));
  const im=shellMat.clone(); im.side=THREE.BackSide;
  const ig=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,56,1,true),im); ig.scale.set(0.97,1,0.97); g.add(ig);

  const hm=new THREE.MeshStandardMaterial({map:headTex,roughness:0.94,metalness:0,envMap,envMapIntensity:0.15});
  [-1,1].forEach(s=>{const m=sh(new THREE.Mesh(new THREE.CircleGeometry(r*.993,56),hm.clone()));m.rotation.x=s===1?-Math.PI/2:Math.PI/2;m.position.y=s*(h/2+.001);g.add(m);});

  [-1,1].forEach(s=>{const m=sh(new THREE.Mesh(new THREE.TorusGeometry(r+HT*.55,HT,12,56),hwMat.clone()));m.rotation.x=Math.PI/2;m.position.y=s*(h/2+HT*.5);g.add(m);});

  const lc=piece.d>=22?12:piece.d>=16?10:piece.d>=13?8:6;
  const lg=new THREE.BoxGeometry(0.024,isBass?.10:.068,0.016);
  const cg=new THREE.CylinderGeometry(0.009,0.009,0.014,12);
  for(let i=0;i<lc;i++){const a=(i/lc)*Math.PI*2,lx=Math.sin(a),lz=Math.cos(a),lr=r+.018;
    const lug=sh(new THREE.Mesh(lg,hwMat));lug.position.set(lx*lr,0,lz*lr);lug.rotation.y=-a;g.add(lug);
    if(!isBass){[-1,1].forEach(s=>{const cap=sh(new THREE.Mesh(cg,hwMat));const cr=r+.022;cap.position.set(lx*cr,s*(h*.34),lz*cr);cap.rotation.z=Math.PI/2;cap.rotation.y=-a;g.add(cap);
      const rod=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,h*.15,6),hwMat);rod.position.set(lx*(r+.025),s*(h*.42),lz*(r+.025));rod.rotation.y=-a;g.add(rod);});}}

  if(isFloor){[0,1,2].forEach(i=>{const a=(i/3)*Math.PI*2+Math.PI*.5,lx2=Math.sin(a)*r*.9,lz2=Math.cos(a)*r*.9;
    const leg=sh(new THREE.Mesh(new THREE.CylinderGeometry(.006,.005,.38,8),hwMat));leg.position.set(lx2,-(h/2+.19),lz2);g.add(leg);
    const foot=sh(new THREE.Mesh(new THREE.CylinderGeometry(.014,.016,.025,12),hwMat));foot.position.set(lx2,-(h/2+.36),lz2);g.add(foot);});}

  if(isBass){[-1,1].forEach(s=>{const sp=sh(new THREE.Mesh(new THREE.CylinderGeometry(.005,.004,.42,8),hwMat));sp.rotation.z=s*.5;sp.position.set(s*.52,-.22,-.15);g.add(sp);});}
  return g;
}

function procCymbal(def, hwMat, envMap) {
  const r=(def.d/2)*S*1.05, g=new THREE.Group();
  const sh=m=>{m.castShadow=true;m.receiveShadow=true;return m;};
  const ct=procCymbalTex(def.type);
  const cm=new THREE.MeshStandardMaterial({map:ct,roughness:def.type==="china"?.38:.20,metalness:.92,envMap,envMapIntensity:1.6,color:def.type==="china"?"#B89030":"#D4B040"});

  const bellH=r*.14;
  const mkProfile=(segs,fn)=>{const p=[];for(let i=0;i<=segs;i++){const t=i/segs;p.push(new THREE.Vector2(t*r,fn(t,r,bellH)));}return p;};

  if(def.type==="hihat"){
    const prof=t=>bellH*(1-Math.min(t/.15,1))-r*.025*Math.sin(t*Math.PI);
    [.008,-.038].forEach(y=>{const m=sh(new THREE.Mesh(new THREE.LatheGeometry(mkProfile(32,t=>prof(t)),48),cm.clone()));m.position.y=y;g.add(m);});
    const rod=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.72,8),hwMat);rod.position.y=-.38;g.add(rod);
    [0,1,2].forEach(i=>{const a=(i/3)*Math.PI*2;const leg=new THREE.Mesh(new THREE.CylinderGeometry(.005,.004,.30,8),hwMat);leg.position.set(Math.sin(a)*.2,-.73,Math.cos(a)*.2);leg.rotation.z=Math.sin(a)*.5;leg.rotation.x=Math.cos(a)*.5;g.add(leg);});
  } else if(def.type==="china") {
    const prof=(t,r,bH)=>{if(t<.15)return bH*(1-t/.15);if(t>.75)return(t-.75)/.25*r*.18;return -r*.03*Math.sin(t*Math.PI);};
    g.add(sh(new THREE.Mesh(new THREE.LatheGeometry(mkProfile(32,prof),56),cm)));
  } else {
    const prof=(t,r,bH)=>{if(t<.15)return bH*(1-t/.15);if(t<.5)return -r*.03*(t-.15)/.35;return -r*.03-r*.04*(t-.5)/.5;};
    g.add(sh(new THREE.Mesh(new THREE.LatheGeometry(mkProfile(32,prof),56),cm)));
  }

  if(def.type!=="hihat"){
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.5,8),hwMat);arm.position.y=-.26;arm.rotation.z=.10;g.add(arm);
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.007,.006,.55,8),hwMat);base.position.set(.06,-.55,0);g.add(base);
    [0,1,2].forEach(i=>{const a=(i/3)*Math.PI*2;const leg=new THREE.Mesh(new THREE.CylinderGeometry(.005,.004,.28,8),hwMat);leg.position.set(Math.sin(a)*.16,-.82,Math.cos(a)*.16);leg.rotation.z=Math.sin(a)*.45;leg.rotation.x=Math.cos(a)*.45;g.add(leg);});}
  return g;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DRUM BUILDER  — tries GLB first, falls back to procedural
// ═══════════════════════════════════════════════════════════════════════════════

// Map a kit piece role+diameter to a manifest model ID
function shellModelId(piece) {
  if (piece.role === "bass")  return `shell_bd_${piece.d}_${piece.h}`;
  if (piece.role === "snare") return `shell_snare_${piece.d}_${Math.round(piece.h*10)}`;
  if (piece.role === "floor") return `shell_ft_${piece.d}_${piece.h}`;
  return `shell_tom_${piece.d}_${piece.h}`;
}

function cymbalModelId(def) {
  return `${def.type}_${def.d}`;
}

async function buildDrumAsync(piece, mats, envMap, onFallback) {
  // Try to load shell GLB
  const shellId = shellModelId(piece);
  const glb = await assets.getModel(shellId, mats, onFallback);

  if (glb) {
    // Position the group — GLB models are centred at their origin
    return glb;
  }

  // Fallback: procedural
  const woodTex = procWoodTex(/* finish resolved outside */piece._finish || "maple_natural");
  woodTex.repeat.set(2.5, 1.0);
  mats.shell.map = woodTex;
  mats.shell.needsUpdate = true;
  return procDrum(piece, mats.shell, mats.hardware, procHeadTex(), envMap);
}

async function buildCymbalAsync(def, mats, envMap, onFallback) {
  const glb = await assets.getModel(cymbalModelId(def), mats, onFallback);
  if (glb) return glb;
  return procCymbal(def, mats.hardware, envMap);
}

// ═══════════════════════════════════════════════════════════════════════════════
// IBL ENVIRONMENT
// ═══════════════════════════════════════════════════════════════════════════════

function buildEnv(renderer) {
  const sz=256; const pmrem=new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const cv=Object.assign(document.createElement("canvas"),{width:sz*4,height:sz*2});
  const c=cv.getContext("2d");
  c.fillStyle="#0A0A0A"; c.fillRect(0,0,cv.width,cv.height);
  const top=c.createRadialGradient(cv.width/2,0,10,cv.width/2,0,cv.height*.7);
  top.addColorStop(0,"rgba(240,235,225,0.55)"); top.addColorStop(.3,"rgba(220,215,205,0.12)"); top.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=top; c.fillRect(0,0,cv.width,cv.height);
  const fill=c.createRadialGradient(0,cv.height*.5,5,0,cv.height*.5,cv.width*.4);
  fill.addColorStop(0,"rgba(80,120,200,0.25)"); fill.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=fill; c.fillRect(0,0,cv.width,cv.height);
  const rim=c.createRadialGradient(cv.width,cv.height*.3,5,cv.width,cv.height*.3,cv.width*.45);
  rim.addColorStop(0,"rgba(200,160,60,0.30)"); rim.addColorStop(1,"rgba(0,0,0,0)");
  c.fillStyle=rim; c.fillRect(0,0,cv.width,cv.height);
  const t=new THREE.CanvasTexture(cv); t.mapping=THREE.EquirectangularReflectionMapping;
  const env=pmrem.fromEquirectangular(t).texture; pmrem.dispose(); t.dispose(); return env;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

const STEPS = ["Kit", "Finish", "Hardware"];

export default function DrumConfiguratorV3() {
  const mountRef  = useRef(null);
  const engRef    = useRef({});
  const mouseRef  = useRef({ down:false, prevX:0, prevY:0, theta:0.42, phi:0.26 });
  const frameRef  = useRef(null);

  const [ready,    setReady]    = useState(false);
  const [step,     setStep]     = useState(0);
  const [finish,   setFinish]   = useState("maple_natural");
  const [hw,       setHw]       = useState("chrome");
  const [kitId,    setKitId]    = useState("5pc");
  const [hover,    setHover]    = useState(null);
  const [zoom,     setZoom]     = useState(3.9);
  const [loading,  setLoading]  = useState(false);
  const [loadPct,  setLoadPct]  = useState(0);
  const [mode,     setMode]     = useState("proc"); // "glb" | "proc" | "mixed"
  const [assetStats, setStats]  = useState({ cached:0, failed:0, glbLoaded:0, procUsed:0 });

  // ── Three.js init ──────────────────────────────────────────────────────────
  useEffect(() => {
    const el = mountRef.current; if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias:true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.4;
    el.appendChild(renderer.domElement);

    // Init asset manager
    assets.init();
    assets.onProgress = (loaded, total) => {
      setLoadPct(total > 0 ? Math.round((loaded / total) * 100) : 0);
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#060606");
    scene.fog = new THREE.FogExp2("#060606", 0.22);

    const envMap = buildEnv(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(40, el.clientWidth/el.clientHeight, 0.01, 100);

    // Lights
    scene.add(new THREE.AmbientLight("#ffffff", 0.18));
    const key = new THREE.DirectionalLight("#FFF6F0", 2.2);
    key.position.set(3.5,6,3); key.castShadow=true;
    key.shadow.mapSize.set(2048,2048); key.shadow.camera.left=key.shadow.camera.bottom=-4;
    key.shadow.camera.right=key.shadow.camera.top=4; key.shadow.bias=-0.001;
    scene.add(key);
    const fill = new THREE.DirectionalLight("#A0C4FF", 0.55); fill.position.set(-4,2,-2.5); scene.add(fill);
    const rim  = new THREE.PointLight("#FFD090",1.6,10); rim.position.set(.6,4,-3.8); scene.add(rim);
    const under= new THREE.PointLight("#2030A0",.35, 5); under.position.set(0,-.6,0); scene.add(under);
    const spot = new THREE.SpotLight("#ffffff",1.8); spot.position.set(0,6,0); spot.angle=.55; spot.penumbra=.9; scene.add(spot);

    // Ground
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.ShadowMaterial({opacity:.50}));
    floor.rotation.x=-Math.PI/2; floor.position.y=-.28; floor.receiveShadow=true; scene.add(floor);
    const glow=new THREE.Mesh(new THREE.CircleGeometry(2.2,64),new THREE.MeshBasicMaterial({color:"#161616",transparent:true,opacity:.7}));
    glow.rotation.x=-Math.PI/2; glow.position.y=-.27; scene.add(glow);

    const drumGroup = new THREE.Group();
    scene.add(drumGroup);
    engRef.current = { renderer, scene, camera, drumGroup, envMap };

    // Mouse + touch orbit
    const m = mouseRef.current;
    const onDown= e=>{m.down=true;m.prevX=e.clientX;m.prevY=e.clientY;};
    const onMove= e=>{if(!m.down)return;m.theta-=(e.clientX-m.prevX)*.005;m.phi=Math.max(.06,Math.min(1.18,m.phi-(e.clientY-m.prevY)*.005));m.prevX=e.clientX;m.prevY=e.clientY;};
    const onUp  = ()=>m.down=false;
    const onTouch= e=>{if(e.touches.length!==1)return;if(e.type==="touchstart"){m.down=true;m.prevX=e.touches[0].clientX;m.prevY=e.touches[0].clientY;}else if(e.type==="touchmove"&&m.down){m.theta-=(e.touches[0].clientX-m.prevX)*.005;m.phi=Math.max(.06,Math.min(1.18,m.phi-(e.touches[0].clientY-m.prevY)*.005));m.prevX=e.touches[0].clientX;m.prevY=e.touches[0].clientY;}else m.down=false;};
    const onWheel= e=>setZoom(z=>Math.max(2,Math.min(6.5,z+e.deltaY*.004)));
    renderer.domElement.addEventListener("mousedown",onDown);
    renderer.domElement.addEventListener("wheel",onWheel,{passive:true});
    window.addEventListener("mousemove",onMove); window.addEventListener("mouseup",onUp);
    renderer.domElement.addEventListener("touchstart",onTouch,{passive:true});
    window.addEventListener("touchmove",onTouch,{passive:true}); window.addEventListener("touchend",onUp);

    const onResize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);};
    window.addEventListener("resize",onResize);

    const target = new THREE.Vector3(0,.32,0);
    const animate = ()=>{
      frameRef.current=requestAnimationFrame(animate);
      if(!m.down) m.theta+=.0015;
      const rad=engRef.current.orbitRadius||3.9;
      camera.position.set(target.x+rad*Math.sin(m.theta)*Math.cos(m.phi),target.y+rad*Math.sin(m.phi),target.z+rad*Math.cos(m.theta)*Math.cos(m.phi));
      camera.lookAt(target);
      renderer.render(scene,camera);
    };
    animate(); setReady(true);

    return ()=>{
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize",onResize);
      window.removeEventListener("mousemove",onMove); window.removeEventListener("mouseup",onUp);
      window.removeEventListener("touchmove",onTouch); window.removeEventListener("touchend",onUp);
      renderer.dispose(); if(el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(()=>{ engRef.current.orbitRadius=zoom; }, [zoom]);

  // ── Rebuild kit ────────────────────────────────────────────────────────────
  const rebuild = useCallback(async () => {
    const { drumGroup, envMap } = engRef.current;
    if (!drumGroup || !envMap) return;

    setLoading(true);
    let glbCount = 0, procCount = 0;

    // Clear scene
    while (drumGroup.children.length) drumGroup.remove(drumGroup.children[0]);

    const fDef = CONFIG.finishes[finish];
    const hDef = CONFIG.hardware[hw];

    const woodTex = procWoodTex(finish);
    woodTex.repeat.set(2.5, 1.0);

    // Build shared PBR materials for this configuration
    const shellMat = new THREE.MeshStandardMaterial({
      map:woodTex, roughness:fDef.roughness, metalness:fDef.metalness,
      envMap, envMapIntensity: fDef.category==="lacquer"?1.2:fDef.category==="wrap"?0.8:0.45,
    });
    const hwMat = new THREE.MeshStandardMaterial({
      color:hDef.color, roughness:hDef.roughness, metalness:hDef.metalness,
      envMap, envMapIntensity:2.2,
    });
    const headMat = new THREE.MeshStandardMaterial({
      map:procHeadTex(), roughness:0.94, metalness:0, envMap, envMapIntensity:0.15,
    });
    const mats = { shell:shellMat, hardware:hwMat, head:headMat };

    const onFallback = () => procCount++;
    const onGlb      = () => glbCount++;

    // Build drums
    const kitDef = CONFIG.kits[kitId];
    for (const piece of kitDef.pieces) {
      piece._finish = finish; // pass finish key through for fallback tex
      const shellId = shellModelId(piece);
      const glb = await assets.getModel(shellId, mats, onFallback);
      if (glb) { onGlb(); }

      const meshGroup = glb || procDrum(piece, shellMat.clone(), hwMat.clone(), procHeadTex(), envMap);
      meshGroup.position.set(...piece.pos);
      meshGroup.rotation.set(...piece.rot);
      drumGroup.add(meshGroup);
    }

    // Build cymbals
    for (const def of CONFIG.cymbals[kitId]) {
      const cId = cymbalModelId(def);
      const glb = await assets.getModel(cId, mats, onFallback);
      if (glb) { onGlb(); }

      const cymGroup = glb || procCymbal(def, hwMat.clone(), envMap);
      cymGroup.position.set(...def.pos);
      cymGroup.rotation.z = def.tilt;
      drumGroup.add(cymGroup);
    }

    // Stool
    const stoolGlb = await assets.getModel("throne", mats, onFallback);
    const stool = stoolGlb || makeProcStool(hwMat.clone());
    stool.position.set(-1.35, .60, .78);
    drumGroup.add(stool);

    // Update mode badge
    const total = glbCount + procCount;
    setMode(glbCount===0 ? "proc" : procCount===0 ? "glb" : "mixed");
    setStats(assets.stats);
    setLoading(false);
    setLoadPct(100);
  }, [finish, hw, kitId]);

  useEffect(() => { if (ready) rebuild(); }, [ready, rebuild]);

  // Procedural stool
  function makeProcStool(hwMat) {
    const g=new THREE.Group(); const sh=m=>{m.castShadow=true;m.receiveShadow=true;return m;};
    const seatMat=new THREE.MeshStandardMaterial({color:"#1A1A1A",roughness:.88,metalness:0});
    g.add(sh(new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.06,32),seatMat))); // seat
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.55,12),hwMat));     // post
    [0,1,2].forEach(i=>{const a=(i/3)*Math.PI*2;const leg=sh(new THREE.Mesh(new THREE.CylinderGeometry(.007,.006,.44,10),hwMat));leg.position.set(Math.sin(a)*.26,-.5,Math.cos(a)*.26);leg.rotation.z=Math.sin(a)*.35;leg.rotation.x=Math.cos(a)*.35;g.add(leg);});
    return g;
  }

  // ── UI ─────────────────────────────────────────────────────────────────────

  const modeColors = { glb:"#48C070", mixed:"#C8A832", proc:"#666" };
  const modeLabel  = { glb:"GLB Models Active", mixed:"Mixed: GLB + Procedural", proc:"Procedural Fallback" };

  const renderPanel = () => {
    if (step===0) return (
      <div style={CSS.panel}>
        <PanelHeader title="Kit Configuration" sub="Choose your drum layout" />
        {Object.entries(CONFIG.kits).map(([id,k])=>(
          <button key={id} style={{...CSS.kitRow,...(kitId===id?CSS.kitRowOn:{})}} onClick={()=>setKitId(id)}>
            <div><div style={CSS.kitName}>{k.label}</div><div style={{...CSS.kitDesc,...(kitId===id?{color:"#C8A832"}:{})}}>{k.desc}</div></div>
            <div style={{...CSS.radio,...(kitId===id?CSS.radioOn:{})}}>{kitId===id&&<div style={CSS.radioDot}/>}</div>
          </button>
        ))}
      </div>
    );
    if (step===1) return (
      <div style={CSS.panel}>
        <PanelHeader title="Shell Finish" sub="Wrap, lacquer or natural" />
        <div style={CSS.swatchGrid}>
          {Object.entries(CONFIG.finishes).map(([id,f])=>(
            <button key={id} style={{...CSS.swatch,...(finish===id?CSS.swatchOn:{})}}
              onClick={()=>setFinish(id)} onMouseEnter={()=>setHover(id)} onMouseLeave={()=>setHover(null)}>
              <div style={{...CSS.swatchDot,background:`linear-gradient(145deg,${f.base} 20%,${f.grain} 100%)`,
                boxShadow:finish===id?`0 0 0 2px #C8A832,0 4px 12px ${f.base}55`:hover===id?`0 4px 16px ${f.base}44`:"none",
                transform:hover===id||finish===id?"scale(1.08)":"scale(1)"}}/>
              <span style={{...CSS.swatchLabel,...(finish===id?{color:"#C8A832"}:{})}}>{f.name}</span>
              <span style={CSS.catTag}>{f.category}</span>
            </button>
          ))}
        </div>
      </div>
    );
    return (
      <div style={CSS.panel}>
        <PanelHeader title="Hardware Finish" sub="Lugs, hoops & stands" />
        <div style={CSS.hwGrid}>
          {Object.entries(CONFIG.hardware).map(([id,h])=>(
            <button key={id} style={{...CSS.hwCard,...(hw===id?CSS.hwCardOn:{})}}
              onClick={()=>setHw(id)} onMouseEnter={()=>setHover(id)} onMouseLeave={()=>setHover(null)}>
              <div style={{...CSS.hwOrb,background:h.color,
                boxShadow:h.metalness>.95?`inset -3px -3px 6px rgba(0,0,0,.55),inset 3px 3px 6px rgba(255,255,255,.40),0 0 0 ${hw===id?"2px #C8A832":"1px #2A2A2A"}`
                  :`inset -2px -2px 5px rgba(0,0,0,.60),0 0 0 ${hw===id?"2px #C8A832":"1px #2A2A2A"}`,
                transform:hover===id||hw===id?"scale(1.1)":"scale(1)"}}/>
              <span style={{...CSS.hwLabel,...(hw===id?{color:"#C8A832"}:{})}}>{h.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={CSS.root}>
      <style>{GCSS}</style>

      {/* ── VIEWPORT ── */}
      <div ref={mountRef} style={CSS.viewport}>
        <div style={CSS.vignette}/>

        {/* Top bar */}
        <div style={CSS.topbar}>
          <div style={CSS.brand}><div style={CSS.brandDot}/>DRUM CONFIGURATOR</div>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {/* Mode badge */}
            <div style={{...CSS.badge,color:modeColors[mode],borderColor:`${modeColors[mode]}30`,background:`${modeColors[mode]}0A`}}>
              <div style={{...CSS.badgeDot,background:modeColors[mode]}}/>
              {modeLabel[mode]}
            </div>
            <div style={CSS.topMeta}>THREE.JS · GLB · DRACO · IBL</div>
          </div>
        </div>

        {/* Loading bar */}
        {loading && (
          <div style={CSS.loadBar}>
            <div style={{...CSS.loadFill,width:`${loadPct}%`}}/>
          </div>
        )}

        {/* Asset stats pill */}
        <div style={CSS.statsPill}>
          <Stat label="GLB" value={assetStats.glbLoaded} color="#48C070"/>
          <div style={{width:1,height:10,background:"#1A1A1A"}}/>
          <Stat label="PROC" value={assetStats.procUsed} color="#666"/>
          <div style={{width:1,height:10,background:"#1A1A1A"}}/>
          <Stat label="CACHE" value={assetStats.cached} color="#C8A832"/>
        </div>

        {/* Zoom */}
        <div style={CSS.zoomControls}>
          <button style={CSS.zoomBtn} onClick={()=>setZoom(z=>Math.max(2,z-.4))}>+</button>
          <div style={CSS.zoomTrack}><div style={{...CSS.zoomThumb,top:`${((zoom-2)/4.5)*100}%`}}/></div>
          <button style={CSS.zoomBtn} onClick={()=>setZoom(z=>Math.min(6.5,z+.4))}>−</button>
        </div>

        <div style={CSS.hint}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="7" stroke="white" strokeWidth="0.8" opacity="0.22"/><path d="M8 3v10M3 8h10" stroke="white" strokeWidth="0.6" opacity="0.22"/></svg>
          <span style={{fontSize:9,letterSpacing:".2em",color:"rgba(255,255,255,.18)"}}>DRAG · SCROLL</span>
        </div>
      </div>

      {/* ── SIDEBAR ── */}
      <aside style={CSS.sidebar}>

        {/* Steps */}
        <div style={CSS.stepRow}>
          {STEPS.map((s,i)=>(
            <button key={i} style={{...CSS.stepBtn,...(step===i?CSS.stepBtnOn:{})}} onClick={()=>setStep(i)}>
              <div style={{...CSS.stepNum,...(step===i?CSS.stepNumOn:{})}}>{i<step?<span style={{fontSize:9}}>✓</span>:i+1}</div>
              <span style={{...CSS.stepLabel,...(step===i?{color:"#EEEBE4"}:{})}}>{s}</span>
            </button>
          ))}
        </div>
        <div style={CSS.stepLine}><div style={{...CSS.stepFill,width:`${(step/(STEPS.length-1))*100}%`}}/></div>

        <div style={{flex:1,overflowY:"auto",overflowX:"hidden"}}>{renderPanel()}</div>

        {/* Nav */}
        <div style={CSS.navRow}>
          <button style={{...CSS.navBtn,opacity:step===0?.25:1}} disabled={step===0} onClick={()=>setStep(s=>s-1)}>← Back</button>
          {step<STEPS.length-1
            ? <button style={CSS.navPrimary} onClick={()=>setStep(s=>s+1)}>Next →</button>
            : <button style={{...CSS.navPrimary,background:"#1E1800",borderColor:"#C8A832",color:"#C8A832"}}>Save Build ↗</button>
          }
        </div>

        {/* Summary */}
        <div style={CSS.summaryBar}>
          <Chip label="Kit"      value={CONFIG.kits[kitId].label}        />
          <Chip label="Finish"   value={CONFIG.finishes[finish].name}    />
          <Chip label="Hardware" value={CONFIG.hardware[hw].name}        />
        </div>
      </aside>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────
function PanelHeader({ title, sub }) {
  return (
    <div style={{marginBottom:22}}>
      <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:300,color:"#EEEBE4",lineHeight:1.2,marginBottom:6}}>{title}</div>
      <div style={{fontSize:10,color:"#333",letterSpacing:".10em"}}>{sub}</div>
    </div>
  );
}
function Chip({ label, value }) {
  return (
    <div style={{flex:1}}>
      <div style={{fontSize:8.5,color:"#2A2A2A",letterSpacing:".18em",marginBottom:3,textTransform:"uppercase"}}>{label}</div>
      <div style={{fontSize:9.5,color:"#C8A832",lineHeight:1.3}}>{value}</div>
    </div>
  );
}
function Stat({ label, value, color }) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:5}}>
      <span style={{fontSize:8,color:"#333",letterSpacing:".14em"}}>{label}</span>
      <span style={{fontSize:9,color,fontVariantNumeric:"tabular-nums"}}>{value}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════════

const GCSS = `@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Cormorant+Garamond:wght@300;400&display=swap');*{box-sizing:border-box;margin:0;padding:0;}button{font-family:inherit;border:none;background:none;cursor:pointer;}::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:#0c0c0c}::-webkit-scrollbar-thumb{background:#222;border-radius:2px}`;

const CSS = {
  root:       { display:"flex", width:"100%", height:"100vh", background:"#060606", fontFamily:"'DM Sans',sans-serif", overflow:"hidden", color:"#888" },
  viewport:   { flex:1, position:"relative", cursor:"grab", userSelect:"none", minWidth:0 },
  vignette:   { position:"absolute", inset:0, pointerEvents:"none", zIndex:1, background:"radial-gradient(ellipse 78% 72% at 50% 52%,transparent 30%,rgba(0,0,0,.88) 100%)" },
  topbar:     { position:"absolute", top:0, left:0, right:0, zIndex:2, padding:"18px 24px", display:"flex", justifyContent:"space-between", alignItems:"center", background:"linear-gradient(to bottom,rgba(0,0,0,.6),transparent)" },
  brand:      { display:"flex", alignItems:"center", gap:8, fontSize:10, letterSpacing:".28em", color:"rgba(255,255,255,.28)", fontWeight:400 },
  brandDot:   { width:6, height:6, borderRadius:"50%", background:"#C8A832" },
  topMeta:    { fontSize:8.5, letterSpacing:".2em", color:"rgba(255,255,255,.12)" },
  badge:      { display:"flex", alignItems:"center", gap:6, padding:"4px 10px", border:"1px solid", borderRadius:20, fontSize:9, letterSpacing:".1em" },
  badgeDot:   { width:5, height:5, borderRadius:"50%" },
  loadBar:    { position:"absolute", top:0, left:0, right:0, height:2, background:"#111", zIndex:5 },
  loadFill:   { height:"100%", background:"#C8A832", transition:"width .3s ease", borderRadius:1 },
  statsPill:  { position:"absolute", bottom:20, right:20, zIndex:2, display:"flex", alignItems:"center", gap:10, background:"rgba(0,0,0,.65)", border:"1px solid #1A1A1A", borderRadius:20, padding:"6px 14px", backdropFilter:"blur(8px)" },
  zoomControls:{ position:"absolute", right:20, top:"50%", transform:"translateY(-50%)", zIndex:2, display:"flex", flexDirection:"column", alignItems:"center", gap:8 },
  zoomBtn:    { width:26, height:26, borderRadius:3, border:"1px solid rgba(255,255,255,.08)", color:"rgba(255,255,255,.30)", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center" },
  zoomTrack:  { width:2, height:60, background:"rgba(255,255,255,.06)", borderRadius:1, position:"relative" },
  zoomThumb:  { position:"absolute", left:-2, width:6, height:6, borderRadius:"50%", background:"#C8A832", transform:"translateY(-50%)" },
  hint:       { position:"absolute", bottom:20, left:"50%", transform:"translateX(-50%)", zIndex:2, display:"flex", alignItems:"center", gap:8 },
  sidebar:    { width:296, background:"#0A0A0A", borderLeft:"1px solid rgba(255,255,255,.04)", display:"flex", flexDirection:"column", padding:"24px 20px 16px", overflow:"hidden" },
  stepRow:    { display:"flex", gap:4, marginBottom:8 },
  stepBtn:    { flex:1, display:"flex", alignItems:"center", gap:7, padding:"7px 6px", borderRadius:3, transition:"all .18s", opacity:.45 },
  stepBtnOn:  { opacity:1 },
  stepNum:    { width:20, height:20, borderRadius:"50%", border:"1px solid #2A2A2A", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:"#444", flexShrink:0, transition:"all .18s" },
  stepNumOn:  { border:"1px solid #C8A832", color:"#C8A832" },
  stepLabel:  { fontSize:10, color:"#2A2A2A", letterSpacing:".08em", transition:"color .18s" },
  stepLine:   { height:1, background:"#161616", borderRadius:1, marginBottom:22, position:"relative" },
  stepFill:   { position:"absolute", top:0, left:0, height:"100%", background:"#C8A832", borderRadius:1, transition:"width .4s ease" },
  panel:      { paddingRight:2 },
  kitRow:     { width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 14px", borderRadius:4, marginBottom:7, border:"1px solid #181818", background:"transparent", textAlign:"left", transition:"all .18s" },
  kitRowOn:   { border:"1px solid #C8A832", background:"rgba(200,168,50,.06)" },
  kitName:    { fontSize:12, fontWeight:500, color:"#888", marginBottom:3 },
  kitDesc:    { fontSize:10, color:"#2E2E2E", letterSpacing:".02em" },
  radio:      { width:16, height:16, borderRadius:"50%", border:"1px solid #2A2A2A", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"border-color .18s" },
  radioOn:    { borderColor:"#C8A832" },
  radioDot:   { width:6, height:6, borderRadius:"50%", background:"#C8A832" },
  swatchGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 },
  swatch:     { padding:"12px 8px 10px", borderRadius:4, border:"1px solid #181818", display:"flex", flexDirection:"column", alignItems:"center", gap:7, background:"transparent", transition:"border .18s" },
  swatchOn:   { border:"1px solid #C8A832", background:"rgba(200,168,50,.04)" },
  swatchDot:  { width:34, height:34, borderRadius:"50%", transition:"all .22s" },
  swatchLabel:{ fontSize:9, color:"#3A3A3A", letterSpacing:".04em", textAlign:"center", transition:"color .18s" },
  catTag:     { fontSize:8, color:"#242424", textTransform:"uppercase", letterSpacing:".14em" },
  hwGrid:     { display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 },
  hwCard:     { padding:"14px 8px 12px", borderRadius:4, border:"1px solid #181818", display:"flex", flexDirection:"column", alignItems:"center", gap:9, background:"transparent", transition:"border .18s" },
  hwCardOn:   { border:"1px solid #C8A832", background:"rgba(200,168,50,.04)" },
  hwOrb:      { width:36, height:36, borderRadius:"50%", transition:"all .22s" },
  hwLabel:    { fontSize:9.5, color:"#333", letterSpacing:".04em", textAlign:"center", transition:"color .18s" },
  navRow:     { display:"flex", gap:8, paddingTop:14, paddingBottom:10, borderTop:"1px solid #141414", marginTop:10 },
  navBtn:     { flex:1, padding:"10px", border:"1px solid #1E1E1E", borderRadius:3, fontSize:11, color:"#444", letterSpacing:".06em" },
  navPrimary: { flex:2, padding:"10px", background:"#1A1A1A", border:"1px solid #303030", borderRadius:3, fontSize:11, color:"#EEEBE4", letterSpacing:".08em", transition:"all .18s" },
  summaryBar: { paddingTop:12, borderTop:"1px solid #111", display:"flex", gap:10 },
};
