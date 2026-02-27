import { useState } from "react";

// ─── YAMAHA DATABASE ──────────────────────────────────────────────────────────
const DB = {
  shellSeries: [
    {
      id: "rydeen", name: "Rydeen", tier: "entry", tierLabel: "Entry", tierColor: "#6A8C6A",
      madeIn: "China", target: "Beginner / Student",
      shell: { material: "Poplar", plies: 6, bearingEdge: "45°", thickness_mm: null },
      hw: { hoops: "1.5mm triple-flanged steel", lugs: "Standard steel", tomMount: "Ball & pipe clamp (22.2mm)", hwFinish: "Chrome" },
      finishes: [
        { id:"blk", name:"Black Glitter",  hex:"#1A1A1A", type:"wrap"    },
        { id:"red", name:"Hot Red",        hex:"#CC2211", type:"wrap"    },
        { id:"nat", name:"Natural Wood",   hex:"#C8956A", type:"natural" },
        { id:"wht", name:"White",          hex:"#F2F0EC", type:"lacquer" },
      ],
      packs: [
        { sku:"RDP0F5", config:"5pc — 20\" BD", bd:20, toms:[10,12], ft:[14], sd:14, msrp:529 },
        { sku:"RDP2F5", config:"5pc — 22\" BD", bd:22, toms:[10,12], ft:[16], sd:14, msrp:549 },
      ],
      toneProfile: "Warm and full. Great for practice rooms and small stages.",
      tags: ["Poplar","6-ply","Wrap finishes","Entry-level"],
    },
    {
      id: "stage_custom", name: "Stage Custom Birch", tier: "intermediate", tierLabel: "Intermediate", tierColor: "#6A7A9C",
      madeIn: "China", target: "Serious amateur / gigging musician",
      shell: { material: "100% Birch", plies: 6, bearingEdge: "45° rounded", thickness_mm: 5.6, bdPlies: 7, bdThickness_mm: 7.0 },
      hw: { hoops: "1.6mm triple-flanged steel", lugs: "Absolute-style low-mass", tomMount: "YESS III", bdClaws: "Die-cast", hwFinish: "Chrome" },
      finishes: [
        { id:"nat", name:"Natural Wood",  hex:"#C2916A", type:"natural" },
        { id:"cran",name:"Cranberry Red", hex:"#8C2020", type:"lacquer" },
        { id:"wht", name:"Pure White",    hex:"#F0EDE8", type:"lacquer" },
        { id:"hon", name:"Honey",         hex:"#C8882A", type:"lacquer" },
        { id:"blu", name:"Silky Blue",    hex:"#2A4A6C", type:"lacquer" },
      ],
      packs: [
        { sku:"SBP0F5", config:"5pc — 20\" BD", bd:20, toms:[10,12], ft:[16], sd:14, msrp:999  },
        { sku:"SBP2F5", config:"5pc — 22\" BD", bd:22, toms:[10,12], ft:[16], sd:14, msrp:1049 },
        { sku:"SBP2F6", config:"6pc — 22\" BD", bd:22, toms:[10,12], ft:[14,16], sd:14, msrp:1249},
      ],
      toneProfile: "Short decay, quick attack, tight with good separation. The classic birch character.",
      tags: ["Birch","6-ply","Hand-lacquered","YESS III","Air Seal"],
    },
    {
      id: "tour_custom", name: "Tour Custom", tier: "professional", tierLabel: "Professional", tierColor: "#9C7A3A",
      madeIn: "Japan", target: "Working / touring professional",
      shell: { material: "100% Maple", plies: 6, bearingEdge: "45°", thickness_mm: 5.6 },
      hw: { hoops: "2.3mm Inverse Dyna Hoop", lugs: "Absolute Lug (anti-loosening)", tomMount: "YESS III", hwFinish: "Chrome" },
      finishes: [
        { id:"bts", name:"Butterscotch Satin", hex:"#C8882A", type:"satin_lacquer" },
        { id:"cas", name:"Candy Apple Satin",  hex:"#AA1A1A", type:"satin_lacquer" },
        { id:"crs", name:"Caramel Satin",      hex:"#8C5A30", type:"satin_lacquer" },
        { id:"chs", name:"Chocolate Satin",    hex:"#3C2010", type:"satin_lacquer" },
        { id:"lcs", name:"Licorice Satin",     hex:"#151515", type:"satin_lacquer" },
      ],
      packs: [
        { sku:"TMP8F3", config:"3pc Bop — 18\" BD", bd:18, toms:[12], ft:[14], sd:null, msrp:1299 },
        { sku:"TMP0F4", config:"4pc — 20\" BD",     bd:20, toms:[10,12], ft:[14], sd:null, msrp:1599 },
        { sku:"TMP2F4", config:"4pc — 22\" BD",     bd:22, toms:[10,12], ft:[16], sd:null, msrp:1699 },
      ],
      indivShells: { toms:[8,10,12,13], ft:[14,16], bd:[18,20,22] },
      toneProfile: "Warm, bright maple. Exceptional projection and expressiveness. Most-requested touring backline kit worldwide.",
      notes: "2024 update: 18\" BD, 8\" rack tom and full à la carte purchasing now available.",
      tags: ["Maple","6-ply","Japan","Satin lacquer","Inverse Dyna Hoop","Touring standard"],
    },
    {
      id: "recording_custom", name: "Recording Custom", tier: "professional", tierLabel: "Professional", tierColor: "#9C7A3A",
      madeIn: "Japan", target: "Studio / session professional",
      shell: { material: "100% Birch", plies: 6, bearingEdge: "45°", thickness_mm: 5.6, interior: "Vintage Natural" },
      hw: { hoops: "Die-cast (toms & snare), wood BD hoops", lugs: "Low-mass lug", tomMount: "YESS III", hwFinish: "Chrome" },
      finishes: [
        { id:"rw",  name:"Real Wood",      hex:"#B8784A", type:"natural"  },
        { id:"cw",  name:"Classic Walnut", hex:"#4A2E18", type:"lacquer"  },
        { id:"sb",  name:"Solid Black",    hex:"#181818", type:"lacquer"  },
        { id:"sg",  name:"Surf Green",     hex:"#4A8C6A", type:"lacquer"  },
        { id:"gld", name:"Sparkling Gold", hex:"#C8A832", type:"sparkle"  },
      ],
      packs: [
        { sku:"RCP0F4", config:"4pc — 20\" BD", bd:20, toms:[10,12], ft:[16], sd:null, msrp:2499 },
        { sku:"RCP2F5", config:"5pc — 22\" BD", bd:22, toms:[10,12], ft:[14,16], sd:null, msrp:2999 },
      ],
      toneProfile: "Short decay, quick attack. The Steve Gadd studio standard. Punchy lows, crisp highs. Heir to the iconic RC9000.",
      tags: ["Birch","6-ply","Japan","Die-cast hoops","Studio standard"],
    },
    {
      id: "abs_hybrid", name: "Absolute Hybrid Maple", tier: "high_end", tierLabel: "High-End", tierColor: "#7A5A9C",
      madeIn: "China (Yamaha-owned)", target: "High-end professional",
      shell: {
        material: "Maple / Wenge / Maple hybrid",
        tomPlies: 7, tomThickness_mm: 6.2, tomConstruction: "3-Maple · 1-Wenge · 3-Maple",
        bdPlies: 9, bdThickness_mm: 8.0, bdConstruction: "4-Maple · 1-Wenge · 4-Maple",
        bearingEdge: "45°/R1.5 (toms) · 30°/R1.5 (BD)", interior: "Vintage Natural lacquer"
      },
      hw: { hoops: "3.0mm chromed aluminium die-cast", lugs: "Hook Lug (PHX-derived)", bdClaws: "Rubber-lined with quick-adjust handles", tomMount: "YESS III", spurs: "Telescopic", hwFinish: "Chrome" },
      finishes: [
        { id:"vn",  name:"Vintage Natural",         hex:"#C49060", type:"natural"  },
        { id:"sb",  name:"Solid Black",             hex:"#181818", type:"lacquer"  },
        { id:"pw",  name:"Polar White",             hex:"#EEEAE4", type:"lacquer"  },
        { id:"ra",  name:"Red Autumn",              hex:"#8C2218", type:"lacquer"  },
        { id:"gcs", name:"Gold Champagne Sparkle",  hex:"#C8A832", type:"sparkle"  },
        { id:"pcs", name:"Pink Champagne Sparkle",  hex:"#E8A0A0", type:"sparkle"  },
      ],
      packs: [
        { sku:"AM0JF40", config:"4pc — 20\" BD", bd:20, toms:[10,12], ft:[16], sd:null, msrp:2799 },
        { sku:"AM2JF40", config:"4pc — 22\" BD", bd:22, toms:[10,12], ft:[16], sd:null, msrp:2999 },
        { sku:"AM2JF50", config:"5pc — 22\" BD", bd:22, toms:[10,12], ft:[14,16], sd:null, msrp:3499 },
      ],
      toneProfile: "Throaty, rich fundamental. Wenge adds density and complexity to maple's brightness. Highly responsive to dynamics.",
      notes: "Wenge (pron. 'When-GAY') — hard, dense African hardwood. Hook Lugs keep rod/washer/hoop together for fast head changes.",
      tags: ["Maple/Wenge hybrid","7-ply","Hook Lug","Die-cast hoops","3.0mm hoops"],
    },
    {
      id: "live_custom_oak", name: "Live Custom Hybrid Oak", tier: "high_end", tierLabel: "High-End", tierColor: "#7A5A9C",
      madeIn: "Japan", target: "High-end live performance",
      shell: { material: "Oak / Phenolic / Oak hybrid", description: "Phenolic sheet between oak plies (PHX concept). Traditional uzukuri surface treatment.", bearingEdge: "45°", interior: "Vintage Natural" },
      hw: { hoops: "Aluminium die-cast", lugs: "Absolute Lug", tomMount: "YESS III", bdSpecial: "Weights at lug points for tight, focused tone", hwFinish: "Chrome" },
      finishes: [
        { id:"osb", name:"Oak Sunburst", hex:"#9C6030", type:"uzukuri" },
        { id:"owt", name:"Oak Wood",     hex:"#A87840", type:"uzukuri" },
        { id:"blk", name:"Matte Black",  hex:"#181818", type:"matte"   },
      ],
      packs: [
        { sku:"LCO0F4", config:"4pc — 20\" BD", bd:20, toms:[10,12], ft:[16], sd:null, msrp:3499 },
        { sku:"LCO2F4", config:"4pc — 22\" BD", bd:22, toms:[10,12], ft:[16], sd:null, msrp:3699 },
      ],
      toneProfile: "Strong attack and projection. Phenolic adds sustain and evenness. Tight, focused bass drum. Oak's natural character with PHX refinement.",
      notes: "Uzukuri finish: soft grain sanded, black-painted, re-sanded. Each kit has a unique, unrepeatable wood texture.",
      tags: ["Oak/Phenolic hybrid","Japan","Uzukuri finish","Absolute Lug","Touring/Live"],
    },
    {
      id: "phx", name: "PHX (Phoenix)", tier: "flagship", tierLabel: "Flagship", tierColor: "#C8A832",
      madeIn: "Japan", target: "Elite professional",
      shell: { material: "Maple · Kapur · Jatoba · Kapur · Maple", plies: 11, description: "Jatoba core sets fundamental pitch. Kapur surrounds it. Maple outer/inner. The most complex Yamaha shell ever.", bearingEdge: "45°", interior: "Vintage Natural" },
      hw: { hoops: "Aluminium die-cast (toms), wood (BD)", lugs: "Hook Lug (PHX-exclusive)", tomMount: "YESS III", hwFinish: ["Chrome", "Gold"] },
      finishes: [
        { id:"mn",  name:"Matte Natural",    hex:"#C49060", type:"natural" },
        { id:"mb",  name:"Matte Black",      hex:"#181818", type:"matte"   },
        { id:"pw",  name:"Polar White",      hex:"#EEEAE4", type:"gloss"   },
        { id:"cs",  name:"Cherry Sunburst",  hex:"#7C2010", type:"burst"   },
      ],
      packs: [
        { sku:"PHX2F5", config:"5pc — 22\" BD", bd:22, toms:[10,12], ft:[14,16], sd:null, msrp:6999 },
      ],
      toneProfile: "Loud, fat and supremely sensitive. Unmatched dynamic range from pianissimo to fortissimo. The ultimate Yamaha drum.",
      notes: "Jatoba (South American hardwood) is the hardest element — responsible for the drum's fundamental note. Available with gold or chrome hardware.",
      tags: ["11-ply","Maple/Kapur/Jatoba","Japan","Flagship","Gold or Chrome","Hook Lug"],
    },
  ],

  snares: [
    { id:"ras_1455", series:"Recording Custom Metal", material:"Aluminium", d:14, h:5.5, shellMm:1.2, hoops:"3mm Al. die-cast",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"Woody warmth, buttery rimshot, dry & focused. Lightest metal.",               hex:"#B8B8C0", msrp:599 },
    { id:"ras_1465", series:"Recording Custom Metal", material:"Aluminium", d:14, h:6.5, shellMm:1.2, hoops:"3mm Al. die-cast",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"As 14×5.5 but deeper fundamental, fuller body.",                              hex:"#B8B8C0", msrp:649 },
    { id:"rss_1455", series:"Recording Custom Metal", material:"Steel",     d:14, h:5.5, shellMm:1.2, hoops:"2.3mm Dyna Hoop",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"Dark for steel. Effortless projection, cutting rimshot.",                      hex:"#A0A0A8", msrp:599 },
    { id:"rss_1470", series:"Recording Custom Metal", material:"Steel",     d:14, h:7.0, shellMm:1.2, hoops:"2.3mm Dyna Hoop",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"Deep, powerful. Loud with aggressive mid/high accentuation.",                  hex:"#A0A0A8", msrp:649 },
    { id:"rbs_1355", series:"Recording Custom Metal", material:"Brass",     d:13, h:6.5, shellMm:1.2, hoops:"2.3mm Dyna Hoop",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"Full mid-range. Dark overtones, warm crack. Most wood-like metal.",             hex:"#C0A030", msrp:649 },
    { id:"rbs_1455", series:"Recording Custom Metal", material:"Brass",     d:14, h:5.5, shellMm:1.2, hoops:"2.3mm Dyna Hoop",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"Full sound, rich mid-range. Dark articulate character.",                       hex:"#C0A030", msrp:649 },
    { id:"rbs_1465", series:"Recording Custom Metal", material:"Brass",     d:14, h:6.5, shellMm:1.2, hoops:"2.3mm Dyna Hoop",  strainer:"Q-type",   centerBead:"Outward (convex)", tone:"Deepest brass character. Maximum warmth and body.",                            hex:"#C0A030", msrp:699 },
    { id:"rcb_1455_rw",series:"Recording Custom Birch",material:"Birch",   d:14, h:5.5, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Real Wood",      hex:"#B8784A", tone:"Warm, natural birch. Wide tuning range, moderate attack.",                  msrp:699 },
    { id:"rcb_1455_cw",series:"Recording Custom Birch",material:"Birch",   d:14, h:5.5, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Classic Walnut", hex:"#4A2E18", tone:"Warm, natural birch. Wide tuning range, moderate attack.",                  msrp:699 },
    { id:"rcb_1455_sb",series:"Recording Custom Birch",material:"Birch",   d:14, h:5.5, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Solid Black",    hex:"#181818", tone:"Warm, natural birch. Wide tuning range, moderate attack.",                  msrp:699 },
    { id:"rcb_1455_sg",series:"Recording Custom Birch",material:"Birch",   d:14, h:5.5, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Surf Green",     hex:"#4A8C6A", tone:"Warm, natural birch. Wide tuning range, moderate attack.",                  msrp:699 },
    { id:"rcb_1480_rw",series:"Recording Custom Birch",material:"Birch",   d:14, h:8.0, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Real Wood",      hex:"#B8784A", tone:"Deep, punchy power snare. Huge crack, massive projection.",               msrp:749 },
    { id:"rcb_1480_cw",series:"Recording Custom Birch",material:"Birch",   d:14, h:8.0, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Classic Walnut", hex:"#4A2E18", tone:"Deep, punchy power snare. Huge crack, massive projection.",               msrp:749 },
    { id:"rcb_1480_sg",series:"Recording Custom Birch",material:"Birch",   d:14, h:8.0, plies:8, thickness_mm:8.0, hoops:"Die-cast",         strainer:"Q-type",   finish:"Surf Green",     hex:"#4A8C6A", tone:"Deep, punchy power snare. Huge crack, massive projection.",               msrp:749 },
    { id:"tms_1455",   series:"Tour Custom Maple",     material:"Maple",    d:14, h:5.5, plies:6, thickness_mm:5.6, hoops:"2.3mm Inv. Dyna",  strainer:"Q-type",   finish:"Multiple satin", hex:"#C8882A", tone:"Warm maple clarity. Versatile from jazz to hard rock.",                     msrp:399 },
    { id:"tms_1465",   series:"Tour Custom Maple",     material:"Maple",    d:14, h:6.5, plies:6, thickness_mm:5.6, hoops:"2.3mm Inv. Dyna",  strainer:"Q-type",   finish:"Multiple satin", hex:"#C8882A", tone:"Deeper maple warmth. More body and punch.",                                  msrp:399 },
    { id:"sbs_1455",   series:"Stage Custom Birch",    material:"Birch",    d:14, h:5.5, plies:6, hoops:"1.6mm triple-flanged steel",          strainer:"Standard", finish:"Multiple",       hex:"#C2916A", tone:"Classic birch snap. Tight and punchy for the price.",                       msrp:249 },
    { id:"ams_1460_vn",series:"Absolute Hybrid Maple", material:"Maple/Wenge",d:14,h:6.0,plies:7, thickness_mm:6.2,hoops:"3.0mm Al. die-cast",strainer:"Q-type",  finish:"Vintage Natural",hex:"#C49060", tone:"Rich, throaty character. Wenge adds complexity and density.",               msrp:799 },
    { id:"ams_1460_sb",series:"Absolute Hybrid Maple", material:"Maple/Wenge",d:14,h:6.0,plies:7, thickness_mm:6.2,hoops:"3.0mm Al. die-cast",strainer:"Q-type",  finish:"Solid Black",    hex:"#181818", tone:"Rich, throaty character. Wenge adds complexity and density.",               msrp:799 },
    { id:"ams_1460_ra",series:"Absolute Hybrid Maple", material:"Maple/Wenge",d:14,h:6.0,plies:7, thickness_mm:6.2,hoops:"3.0mm Al. die-cast",strainer:"Q-type",  finish:"Red Autumn",     hex:"#8C2218", tone:"Rich, throaty character. Wenge adds complexity and density.",               msrp:799 },
  ],

  hardware: {
    pedals: [
      { id:"fp6110a", name:"FP-6110A", series:"600", tier:"entry",    type:"single", drive:"Single chain",  msrp:89,  features:["Basic spring tension","Standard felt beater"] },
      { id:"fp7210a", name:"FP-7210A", series:"700", tier:"mid",      type:"single", drive:"Double chain",  msrp:149, features:["Adjustable tension","Dual-surface beater","Memory lock"] },
      { id:"dfp7210", name:"DFP-7210", series:"700", tier:"mid",      type:"double", drive:"Double chain",  msrp:249, features:["Adjustable tension","Dual-surface beaters","Stabilising spikes"] },
      { id:"fp9c",    name:"FP-9C",    series:"FP9", tier:"flagship", type:"single", drive:"Double chain / belt", msrp:499, features:["3-pos. Quick-Adjust cam","Axle-Stabilising Bearing Chamber","Auto-lock spring knob","Weight-adjust beater (Al 3g + Brass 9g)","Mirror footboard","Semi-hard case","Inspired by YZF-R1 motorcycle"] },
      { id:"dfp9c",   name:"DFP-9C",   series:"FP9", tier:"flagship", type:"double", drive:"Double chain",  msrp:749, features:["All FP-9C features both sides","Zero-play linkage","Per-side 3-position cam"] },
      { id:"dfp9d",   name:"DFP-9D",   series:"FP9", tier:"flagship", type:"double", drive:"Direct drive",  msrp:799, features:["All FP-9C features","1:1 direct transfer","3-position link adjust","Semi-hard case"] },
    ],
    hiHatStands: [
      { id:"hs650a",  name:"HS-650A",  series:"600",  tier:"entry",    legs:3, drive:"Chain",       msrp:79,  features:["Lightweight","Compact","Basic tension"] },
      { id:"hs740a",  name:"HS-740A",  series:"700",  tier:"mid",      legs:3, drive:"Chain",       msrp:119, features:["Rotating legs","Memory lock","Adjustable tension"] },
      { id:"hs1200",  name:"HS-1200",  series:"1200", tier:"pro",      legs:3, drive:"Pull rod",    msrp:249, features:["2×single + 1×double-braced legs (double-pedal clearance)","Retractable spike","2 pull-rod lengths included","Self-locking cymbal seat"] },
      { id:"hs1200t", name:"HS-1200T", series:"1200", tier:"pro",      legs:2, drive:"Toggle link", msrp:299, features:["Toggle: light at top → stronger through stroke","Narrow footboard for multi-pedal setups","Self-locking cymbal seat"] },
      { id:"hs1200d", name:"HS-1200D", series:"1200", tier:"pro",      legs:2, drive:"Direct pull", msrp:299, features:["Even strong feel throughout stroke","Ideal for powerful players","Narrow footboard","Self-locking cymbal seat"] },
      { id:"hhs9d",   name:"HHS9D",    series:"HHS9", tier:"flagship", legs:2, drive:"Direct Link + ball bearings", msrp:399, features:["Ball bearings in drive, hinge AND upper sections","Mirror-polished footboard with blue accents","Free-moving individual legs with position markings","Shares DNA with FP9 flagship pedal"] },
    ],
    snareStands: [
      { id:"ss740a", name:"SS-740A", series:"700",  tier:"mid",      height_in:"15.7–21.3", tilter:"Standard",          msrp:69,  features:["Double-braced legs","3 rubber arms"] },
      { id:"ss950",  name:"SS-950",  series:"900",  tier:"pro",      height_in:"17.72–24",  tilter:"Ball & socket (centred)",msrp:129, features:["Detachable basket","Rubber feet with adjustable spikes","Any-angle tilt"] },
    ],
    cymbalStands: [
      { id:"cs755a",  name:"CS-755A Straight", series:"700",  tier:"mid",      type:"straight", msrp:59,  features:["Double-braced","Memory lock","Tilter"] },
      { id:"cs755b",  name:"CS-755B Boom",     series:"700",  tier:"mid",      type:"boom",     msrp:69,  features:["Double-braced","Memory lock","Tilter","Adjustable boom"] },
      { id:"cs950b",  name:"CS-950B Boom",     series:"900",  tier:"pro",      type:"boom",     msrp:109, features:["Double-braced","Memory lock","Counterweighted boom","Heavy-duty"] },
    ],
    packs: [
      { id:"hw680w", name:"HW-680W", series:"600", tier:"entry",    msrp:299, includes:["HS-650A hi-hat","FP-6110A pedal","SS-740A snare stand","CS-655B boom ×2"] },
      { id:"hw780w", name:"HW-780W", series:"700", tier:"mid",      msrp:449, includes:["HS-740A hi-hat","FP-7210A pedal","SS-740A snare stand","CS-755B boom ×2"] },
    ],
  },
};

// ─── TIER CONFIG ─────────────────────────────────────────────────────────────
const TIER_META = {
  entry:        { label:"Entry",        color:"#6A8C6A", bg:"#6A8C6A18" },
  intermediate: { label:"Intermediate", color:"#6A7A9C", bg:"#6A7A9C18" },
  professional: { label:"Professional", color:"#9C7A3A", bg:"#9C7A3A18" },
  high_end:     { label:"High-End",     color:"#7A5A9C", bg:"#7A5A9C18" },
  flagship:     { label:"Flagship",     color:"#C8A832", bg:"#C8A83218" },
  mid:          { label:"Mid-Range",    color:"#6A7A9C", bg:"#6A7A9C18" },
  pro:          { label:"Professional", color:"#9C7A3A", bg:"#9C7A3A18" },
};

const GCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600&family=IBM+Plex+Mono:wght@300;400;500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#0C0C0C;}
  button{font-family:inherit;cursor:pointer;border:none;background:none;}
  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-track{background:#111;}
  ::-webkit-scrollbar-thumb{background:#2A2A2A;border-radius:2px;}
  ::-webkit-scrollbar-thumb:hover{background:#3A3A3A;}
  .card:hover{border-color:#2A2A2A!important;}
  .tagpill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:2px;font-size:9px;letter-spacing:.12em;border:1px solid #1E1E1E;color:#3A3A3A;background:#111;white-space:nowrap;}
  .swatch-dot{transition:transform .2s,box-shadow .2s;}
  .swatch-dot:hover{transform:scale(1.12);}
  .row-item:hover{background:#111!important;}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
  .fadeIn{animation:fadeIn .25s ease forwards;}
`;

const T = {
  root:    { display:"flex", flexDirection:"column", width:"100%", minHeight:"100vh", background:"#0C0C0C", fontFamily:"'IBM Plex Mono',monospace", color:"#888" },
  // NAV
  nav:     { background:"#080808", borderBottom:"1px solid #141414", padding:"0 28px", display:"flex", alignItems:"stretch", gap:0 },
  navLogo: { display:"flex", alignItems:"center", gap:10, padding:"14px 28px 14px 0", borderRight:"1px solid #141414", marginRight:24 },
  navDot:  { width:8, height:8, borderRadius:"50%", background:"#C8A832" },
  navBrand:{ fontSize:11, letterSpacing:".22em", color:"rgba(255,255,255,.5)", fontFamily:"'Playfair Display',serif", fontStyle:"italic" },
  navSub:  { fontSize:9, letterSpacing:".28em", color:"#2A2A2A", marginTop:2 },
  navTab:  { padding:"0 18px", fontSize:10, letterSpacing:".14em", border:"none", borderBottom:"2px solid transparent", color:"#2A2A2A", transition:"all .16s", display:"flex", alignItems:"center", gap:7 },
  navOn:   { color:"#C8A832", borderBottomColor:"#C8A832" },
  navCount:{ padding:"2px 6px", background:"#1A1A1A", borderRadius:2, fontSize:8, color:"#444" },
  // LAYOUT
  body:    { display:"flex", flex:1, overflow:"hidden" },
  sidebar: { width:220, background:"#080808", borderRight:"1px solid #111", display:"flex", flexDirection:"column", overflow:"hidden" },
  main:    { flex:1, overflow:"auto", padding:"24px" },
  // SIDEBAR
  sideHead:{ padding:"16px 16px 10px", fontSize:9, letterSpacing:".2em", color:"#222", borderBottom:"1px solid #111" },
  sideItem:{ padding:"9px 16px", fontSize:10, cursor:"pointer", transition:"all .14s", display:"flex", justifyContent:"space-between", alignItems:"center", borderLeft:"2px solid transparent" },
  sideOn:  { color:"#EEEBE4", background:"rgba(200,168,50,.05)", borderLeftColor:"#C8A832" },
  // CARDS
  grid2:   { display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 },
  grid3:   { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 },
  card:    { background:"#0E0E0E", border:"1px solid #181818", borderRadius:4, padding:"18px", cursor:"pointer", transition:"border-color .18s" },
  // DETAIL
  detPane: { background:"#0A0A0A", border:"1px solid #181818", borderRadius:4, padding:"24px", display:"flex", flexDirection:"column", gap:16 },
  specRow: { display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"9px 0", borderBottom:"1px solid #111" },
  specKey: { fontSize:9.5, color:"#282828", letterSpacing:".12em", flex:1 },
  specVal: { fontSize:10, color:"#888", textAlign:"right", flex:2, lineHeight:1.5 },
  // MISC
  h1:      { fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:400, color:"#EEEBE4", lineHeight:1.2 },
  h2:      { fontFamily:"'Playfair Display',serif", fontSize:18, fontWeight:400, color:"#EEEBE4" },
  h3:      { fontFamily:"'Playfair Display',serif", fontSize:14, fontWeight:400, color:"#C49060" },
  label:   { fontSize:9, letterSpacing:".18em", color:"#242424" },
  value:   { fontSize:11, color:"#686868", lineHeight:1.5 },
  mono:    { fontFamily:"'IBM Plex Mono',monospace" },
  pill:    { display:"inline-flex", alignItems:"center", padding:"3px 10px", borderRadius:2, fontSize:9, letterSpacing:".10em", border:"1px solid" },
};

function TierPill({ tier }) {
  const m = TIER_META[tier] || TIER_META.entry;
  return <span style={{ ...T.pill, color: m.color, borderColor: `${m.color}40`, background: m.bg }}>{m.label}</span>;
}

function FinishSwatch({ f, selected, onClick }) {
  const isSel = selected === f.id;
  return (
    <button onClick={() => onClick(f.id)} title={f.name} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:5, background:"none", border:"none" }}>
      <div className="swatch-dot" style={{
        width:26, height:26, borderRadius:"50%",
        background: f.type === "sparkle" ? `radial-gradient(circle at 35% 35%, #fff8, transparent 55%), ${f.hex}` : f.hex,
        boxShadow: isSel ? `0 0 0 2px #C8A832, 0 4px 10px ${f.hex}66` : `0 0 0 1px #222`,
        transform: isSel ? "scale(1.14)" : "scale(1)",
        transition: "all .2s",
      }}/>
      <span style={{ fontSize:8, color: isSel ? "#C8A832":"#242424", letterSpacing:".06em", textAlign:"center", maxWidth:52, lineHeight:1.3 }}>{f.name}</span>
    </button>
  );
}

function ShellCard({ s, selected, onClick }) {
  const isSel = selected?.id === s.id;
  return (
    <div className="card" onClick={() => onClick(s)} style={{
      ...T.card,
      border: isSel ? "1px solid #C8A832" : "1px solid #181818",
      background: isSel ? "#0F0E0A" : "#0E0E0E",
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:10 }}>
        <div style={{ ...T.h2, fontSize:15 }}>{s.name}</div>
        <TierPill tier={s.tier} />
      </div>
      <div style={{ fontSize:9, color:"#2A2A2A", letterSpacing:".12em", marginBottom:10 }}>
        {s.madeIn} &nbsp;·&nbsp; {s.target}
      </div>
      <div style={{ display:"flex", gap:5, flexWrap:"wrap", marginBottom:12 }}>
        {s.finishes.map(f => (
          <div key={f.id} title={f.name} style={{ width:14, height:14, borderRadius:"50%",
            background: f.type==="sparkle" ? `radial-gradient(circle at 35% 35%, #fff6, transparent 60%), ${f.hex}` : f.hex,
            boxShadow:`0 0 0 1px #222` }}/>
        ))}
      </div>
      <div style={{ fontSize:9.5, color:"#3A3A3A", lineHeight:1.6, marginBottom:10 }}>{s.toneProfile}</div>
      <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
        {s.tags?.slice(0,4).map(t => <span key={t} className="tagpill">{t}</span>)}
      </div>
    </div>
  );
}

function ShellDetail({ s }) {
  const [selFin, setSelFin] = useState(s.finishes[0].id);
  const fin = s.finishes.find(f => f.id === selFin);
  return (
    <div className="fadeIn" style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
      {/* left */}
      <div style={T.detPane}>
        {/* header */}
        <div>
          <div style={{ ...T.label, marginBottom:6 }}>SERIES</div>
          <div style={{ ...T.h1, marginBottom:6 }}>{s.name}</div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <TierPill tier={s.tier} />
            <span style={{ fontSize:9, color:"#2A2A2A", letterSpacing:".12em" }}>{s.madeIn}</span>
          </div>
        </div>
        {/* shell spec */}
        <div>
          <div style={{ ...T.label, marginBottom:10 }}>SHELL CONSTRUCTION</div>
          {[
            ["Material",    s.shell.material],
            s.shell.plies       && ["Plies",          `${s.shell.plies}-ply`],
            s.shell.thickness_mm&& ["Thickness",      `${s.shell.thickness_mm}mm`],
            s.shell.bdPlies     && ["BD Plies",        `${s.shell.bdPlies}-ply (${s.shell.bdThickness_mm}mm)`],
            ["Bearing Edge",  s.shell.bearingEdge],
            s.shell.interior    && ["Interior",        s.shell.interior],
            s.shell.description && ["Construction",    s.shell.description],
          ].filter(Boolean).map(([k,v]) => (
            <div key={k} style={T.specRow}>
              <span style={T.specKey}>{k}</span>
              <span style={T.specVal}>{v}</span>
            </div>
          ))}
        </div>
        {/* hardware spec */}
        <div>
          <div style={{ ...T.label, marginBottom:10 }}>HARDWARE</div>
          {[
            ["Hoops",      s.hw.hoops],
            ["Lugs",       s.hw.lugs],
            ["Tom Mount",  s.hw.tomMount],
            s.hw.bdClaws    && ["BD Claws",   s.hw.bdClaws],
            s.hw.bdSpecial  && ["BD Note",    s.hw.bdSpecial],
            ["Finish",     Array.isArray(s.hw.hwFinish) ? s.hw.hwFinish.join(" / ") : s.hw.hwFinish],
          ].filter(Boolean).map(([k,v]) => (
            <div key={k} style={T.specRow}>
              <span style={T.specKey}>{k}</span>
              <span style={T.specVal}>{v}</span>
            </div>
          ))}
        </div>
        {/* notes */}
        {(s.toneProfile || s.notes) && (
          <div style={{ padding:"14px", background:"#111", borderRadius:3, borderLeft:"2px solid #C8A83240" }}>
            <div style={{ ...T.label, marginBottom:6 }}>TONE PROFILE</div>
            <div style={{ fontSize:10, color:"#484848", lineHeight:1.7 }}>{s.toneProfile}</div>
            {s.notes && <div style={{ fontSize:9.5, color:"#303030", marginTop:8, lineHeight:1.7 }}>⚑ {s.notes}</div>}
          </div>
        )}
      </div>
      {/* right */}
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {/* finish selector */}
        <div style={T.detPane}>
          <div style={T.label}>AVAILABLE FINISHES</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:14 }}>
            {s.finishes.map(f => <FinishSwatch key={f.id} f={f} selected={selFin} onClick={setSelFin}/>)}
          </div>
          {fin && (
            <div style={{ display:"flex", gap:12, alignItems:"center" }}>
              <div style={{ width:36, height:36, borderRadius:"50%",
                background: fin.type==="sparkle" ? `radial-gradient(circle at 35% 35%, #fff8, transparent 55%), ${fin.hex}` : fin.hex,
                boxShadow:`0 0 0 2px #C8A832, 0 6px 18px ${fin.hex}55`, flexShrink:0 }}/>
              <div>
                <div style={{ fontSize:12, color:"#EEEBE4", marginBottom:3 }}>{fin.name}</div>
                <div style={{ fontSize:9, color:"#2A2A2A", letterSpacing:".12em" }}>{fin.type.replace("_"," ").toUpperCase()} &nbsp;·&nbsp; {fin.hex.toUpperCase()}</div>
              </div>
            </div>
          )}
        </div>
        {/* shell packs */}
        <div style={T.detPane}>
          <div style={T.label}>SHELL PACKS</div>
          {s.packs.map(p => (
            <div key={p.sku} className="row-item" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"10px 8px", borderRadius:3, transition:"background .14s" }}>
              <div>
                <div style={{ fontSize:9.5, color:"#C8A832", marginBottom:4, letterSpacing:".08em" }}>{p.sku}</div>
                <div style={{ fontSize:11, color:"#888", marginBottom:6 }}>{p.config}</div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  <span className="tagpill">BD {p.bd}″</span>
                  {p.toms.map(t => <span key={t} className="tagpill">TT {t}″</span>)}
                  {p.ft.map(f => <span key={f} className="tagpill">FT {f}″</span>)}
                  {p.sd && <span className="tagpill">SD {p.sd}″</span>}
                </div>
              </div>
              <div style={{ fontSize:13, color:"#C8A832", letterSpacing:".04em" }}>${p.msrp.toLocaleString()}</div>
            </div>
          ))}
        </div>
        {/* individual shells */}
        {s.indivShells && (
          <div style={T.detPane}>
            <div style={T.label}>INDIVIDUAL SHELLS AVAILABLE</div>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {[["Toms", s.indivShells.toms], ["Floor Toms", s.indivShells.ft], ["Bass Drums", s.indivShells.bd]].map(([l,arr]) => (
                <div key={l} style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <span style={{ fontSize:9, color:"#242424", width:72, letterSpacing:".10em" }}>{l}</span>
                  <div style={{ display:"flex", gap:4 }}>
                    {arr.map(s => <span key={s} className="tagpill">{s}″</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* tags */}
        <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
          {s.tags?.map(t => <span key={t} className="tagpill">{t}</span>)}
        </div>
      </div>
    </div>
  );
}

function SnareRow({ s, selected, onClick }) {
  const isSel = selected?.id === s.id;
  return (
    <div className="row-item" onClick={() => onClick(s)} style={{
      display:"flex", alignItems:"center", gap:16, padding:"12px 14px", borderRadius:3,
      background: isSel ? "#0F0E0A":"transparent", cursor:"pointer",
      borderLeft: isSel ? "2px solid #C8A832":"2px solid transparent", transition:"all .14s",
    }}>
      <div style={{ width:28, height:28, borderRadius:"50%", background: s.hex, boxShadow:`0 0 0 1px #222`, flexShrink:0 }}/>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:"flex", gap:8, alignItems:"baseline", marginBottom:3 }}>
          <span style={{ fontSize:10.5, color:"#888" }}>{s.material} {s.d}″×{s.h}″</span>
          <span style={{ fontSize:9, color:"#2A2A2A" }}>{s.finish || s.material}</span>
        </div>
        <div style={{ fontSize:9, color:"#282828", letterSpacing:".06em" }}>{s.series}</div>
      </div>
      <div style={{ fontSize:9, color:"#2A2A2A", width:60, textAlign:"right" }}>{s.hoops}</div>
      <div style={{ fontSize:12, color:"#C8A832", width:50, textAlign:"right" }}>${s.msrp}</div>
    </div>
  );
}

function SnareDetail({ s }) {
  return (
    <div className="fadeIn" style={T.detPane}>
      <div>
        <div style={T.label}>SNARE DRUM</div>
        <div style={{ ...T.h1, fontSize:22, marginTop:6, marginBottom:8 }}>
          {s.material} {s.d}″ × {s.h}″
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <TierPill tier={s.series.includes("Flagship")||s.series.includes("Recording")?"professional":"intermediate"} />
          <span style={{ fontSize:9, color:"#2A2A2A" }}>{s.series}</span>
        </div>
      </div>
      <div style={{ display:"flex", gap:24 }}>
        <div style={{ flex:1 }}>
          {[
            ["Material",    s.material],
            s.plies         && ["Plies",       `${s.plies}-ply`],
            s.thickness_mm  && ["Thickness",   `${s.thickness_mm}mm`],
            s.shellMm       && ["Shell",        `${s.shellMm}mm`],
            s.centerBead    && ["Center Bead",  s.centerBead],
            ["Hoops",       s.hoops],
            ["Strainer",    s.strainer],
            s.finish        && ["Finish",       s.finish],
          ].filter(Boolean).map(([k,v]) => (
            <div key={k} style={T.specRow}>
              <span style={T.specKey}>{k}</span>
              <span style={T.specVal}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ ...T.label, marginBottom:8 }}>TONE CHARACTER</div>
          <div style={{ fontSize:10.5, color:"#585858", lineHeight:1.8, padding:"12px", background:"#111", borderRadius:3, borderLeft:"2px solid #C8A83230" }}>
            {s.tone}
          </div>
          <div style={{ marginTop:14, display:"flex", gap:8, alignItems:"center" }}>
            <div style={{ width:40, height:40, borderRadius:"50%", background:s.hex, boxShadow:`0 0 0 2px #C8A832, 0 6px 14px ${s.hex}55` }}/>
            <div>
              <div style={{ fontSize:18, color:"#C8A832" }}>${s.msrp}</div>
              <div style={{ fontSize:9, color:"#242424" }}>USD MSRP</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HardwareSection({ data }) {
  const [selPedal, setSelPedal] = useState(null);
  const tierOrder = { entry:0, mid:1, pro:2, flagship:3 };

  const PedalCard = ({ p }) => (
    <div className="card" onClick={() => setSelPedal(selPedal?.id===p.id ? null : p)} style={{
      ...T.card, border: selPedal?.id===p.id ? "1px solid #C8A832":"1px solid #181818",
      background: selPedal?.id===p.id ? "#0F0E0A":"#0E0E0E",
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
        <div style={{ fontSize:13, color:"#EEEBE4" }}>{p.name}</div>
        <TierPill tier={p.tier} />
      </div>
      <div style={{ fontSize:9.5, color:"#2A2A2A", marginBottom:6 }}>
        {p.type.toUpperCase()} · {p.drive}
      </div>
      <div style={{ fontSize:15, color:"#C8A832" }}>${p.msrp}</div>
      {selPedal?.id===p.id && (
        <div style={{ marginTop:12, paddingTop:12, borderTop:"1px solid #1A1A1A" }}>
          {p.features.map(f => (
            <div key={f} style={{ display:"flex", gap:6, marginBottom:5 }}>
              <span style={{ color:"#C8A832", fontSize:9, marginTop:1 }}>›</span>
              <span style={{ fontSize:9.5, color:"#484848", lineHeight:1.5 }}>{f}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const StandTable = ({ items, cols }) => (
    <div style={{ display:"flex", flexDirection:"column", gap:0 }}>
      {items.sort((a,b)=>(tierOrder[a.tier]||0)-(tierOrder[b.tier]||0)).map(s => (
        <div key={s.id} className="row-item" style={{ display:"flex", gap:12, alignItems:"flex-start", padding:"10px 10px", borderRadius:3, transition:"background .14s", borderBottom:"1px solid #111" }}>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
              <span style={{ fontSize:11, color:"#888" }}>{s.name}</span>
              <TierPill tier={s.tier} />
            </div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {s.features?.slice(0,3).map(f => <span key={f} className="tagpill">{f}</span>)}
            </div>
          </div>
          {s.drive  && <div style={{ fontSize:9, color:"#2A2A2A", width:100, textAlign:"right", lineHeight:1.5 }}>{s.drive}</div>}
          {s.legs   && <div style={{ fontSize:9, color:"#2A2A2A", width:40, textAlign:"right" }}>{s.legs}-leg</div>}
          {s.height_in && <div style={{ fontSize:9, color:"#2A2A2A", width:64, textAlign:"right" }}>{s.height_in}″</div>}
          {s.type   && <div style={{ fontSize:9, color:"#2A2A2A", width:56, textAlign:"right" }}>{s.type}</div>}
          <div style={{ fontSize:13, color:"#C8A832", width:50, textAlign:"right" }}>${s.msrp}</div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:28 }}>
      <Section title="Bass Drum Pedals" count={data.pedals.length}>
        <div style={T.grid3}>{data.pedals.map(p => <PedalCard key={p.id} p={p} />)}</div>
      </Section>
      <Section title="Hi-Hat Stands" count={data.hiHatStands.length}>
        <StandTable items={data.hiHatStands} />
      </Section>
      <Section title="Snare Stands" count={data.snareStands.length}>
        <StandTable items={data.snareStands} />
      </Section>
      <Section title="Cymbal Stands" count={data.cymbalStands.length}>
        <StandTable items={data.cymbalStands} />
      </Section>
      <Section title="Hardware Packs" count={data.packs.length}>
        <div style={T.grid2}>
          {data.packs.map(p => (
            <div key={p.id} style={T.detPane}>
              <div style={{ display:"flex", justifyContent:"space-between" }}>
                <div style={{ ...T.h2, fontSize:14 }}>{p.name}</div>
                <div style={{ fontSize:15, color:"#C8A832" }}>${p.msrp}</div>
              </div>
              <TierPill tier={p.tier} />
              <div style={{ display:"flex", flexDirection:"column", gap:5, marginTop:4 }}>
                {p.includes.map(i => (
                  <div key={i} style={{ display:"flex", gap:6 }}>
                    <span style={{ color:"#C8A83260" }}>›</span>
                    <span style={{ fontSize:9.5, color:"#484848" }}>{i}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, count, children }) {
  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14, paddingBottom:10, borderBottom:"1px solid #141414" }}>
        <div style={{ ...T.h3, fontSize:12 }}>{title}</div>
        <div style={{ fontSize:8, color:"#242424", background:"#141414", padding:"2px 7px", borderRadius:2 }}>{count}</div>
      </div>
      {children}
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function YamahaDB() {
  const [tab, setTab] = useState("shells");
  const [selShell, setSelShell] = useState(null);
  const [selSnare, setSelSnare] = useState(null);
  const [filter, setFilter] = useState("all");

  const TABS = [
    { id:"shells",   label:"Shell Series",  count:DB.shellSeries.length },
    { id:"snares",   label:"Snare Drums",   count:DB.snares.length },
    { id:"hardware", label:"Hardware",      count: DB.hardware.pedals.length + DB.hardware.hiHatStands.length + DB.hardware.snareStands.length + DB.hardware.cymbalStands.length },
  ];

  const TIERS = ["all","entry","intermediate","professional","high_end","flagship"];

  const filteredShells = DB.shellSeries.filter(s => filter==="all" || s.tier===filter);

  const snareSeries = [...new Set(DB.snares.map(s => s.series))];
  const [snareSer, setSnareSer] = useState("all");
  const filteredSnares = DB.snares.filter(s => snareSer==="all" || s.series===snareSer);

  return (
    <div style={T.root}>
      <style>{GCSS}</style>

      {/* NAV */}
      <nav style={T.nav}>
        <div style={T.navLogo}>
          <div style={T.navDot}/>
          <div>
            <div style={T.navBrand}>Yamaha</div>
            <div style={T.navSub}>DRUM DATABASE</div>
          </div>
        </div>
        {TABS.map(t => (
          <button key={t.id} style={{ ...T.navTab, ...(tab===t.id ? T.navOn : {}) }} onClick={() => { setTab(t.id); setSelShell(null); setSelSnare(null); }}>
            {t.label}
            <span style={{ ...T.navCount, ...(tab===t.id ? { background:"#C8A83220", color:"#C8A832" }:{}) }}>{t.count}</span>
          </button>
        ))}
        <div style={{ flex:1 }}/>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"0 16px" }}>
          <span style={{ fontSize:9, color:"#181818", letterSpacing:".18em" }}>YAMAHA DRUMS · 2024–25 CATALOGUE</span>
        </div>
      </nav>

      <div style={T.body}>

        {/* SHELLS TAB */}
        {tab==="shells" && (
          <>
            <aside style={T.sidebar}>
              <div style={T.sideHead}>FILTER BY TIER</div>
              {TIERS.map(t => {
                const m = TIER_META[t];
                const n = t==="all" ? DB.shellSeries.length : DB.shellSeries.filter(s=>s.tier===t).length;
                return (
                  <div key={t} style={{ ...T.sideItem, ...(filter===t ? T.sideOn : {}), color: filter===t ? (m?.color||"#EEEBE4") : "#2A2A2A" }}
                    onClick={() => { setFilter(t); setSelShell(null); }}>
                    {t==="all" ? "All Series" : (m?.label||t)}
                    <span style={{ fontSize:9, color: filter===t ? "#C8A832":"#1A1A1A", background:"#141414", padding:"1px 6px", borderRadius:2 }}>{n}</span>
                  </div>
                );
              })}
              <div style={{ flex:1 }}/>
              <div style={{ padding:"12px 16px", fontSize:8.5, color:"#1A1A1A", lineHeight:1.8, borderTop:"1px solid #111" }}>
                {DB.shellSeries.length} series · {DB.shellSeries.reduce((a,s)=>a+s.packs.length,0)} shell packs documented
              </div>
            </aside>
            <main style={T.main}>
              {selShell ? (
                <div>
                  <button onClick={() => setSelShell(null)} style={{ fontSize:9.5, color:"#2A2A2A", letterSpacing:".12em", marginBottom:18, display:"flex", alignItems:"center", gap:6 }}>
                    ← <span>ALL SERIES</span>
                  </button>
                  <ShellDetail s={selShell} />
                </div>
              ) : (
                <div>
                  <div style={{ marginBottom:20 }}>
                    <div style={{ ...T.h1, marginBottom:6 }}>Shell Series</div>
                    <div style={{ fontSize:10, color:"#242424" }}>
                      Yamaha acoustic drums — {filteredShells.length} series shown
                    </div>
                  </div>
                  <div style={T.grid2}>
                    {filteredShells.map(s => <ShellCard key={s.id} s={s} selected={selShell} onClick={setSelShell} />)}
                  </div>
                </div>
              )}
            </main>
          </>
        )}

        {/* SNARES TAB */}
        {tab==="snares" && (
          <>
            <aside style={T.sidebar}>
              <div style={T.sideHead}>FILTER BY SERIES</div>
              {["all", ...snareSeries].map(ser => {
                const n = ser==="all" ? DB.snares.length : DB.snares.filter(s=>s.series===ser).length;
                return (
                  <div key={ser} style={{ ...T.sideItem, ...(snareSer===ser ? T.sideOn : {}) }}
                    onClick={() => { setSnareSer(ser); setSelSnare(null); }}>
                    <span style={{ fontSize:9 }}>{ser==="all" ? "All Snares" : ser}</span>
                    <span style={{ fontSize:9, color: snareSer===ser ? "#C8A832":"#1A1A1A", background:"#141414", padding:"1px 6px", borderRadius:2 }}>{n}</span>
                  </div>
                );
              })}
              <div style={{ flex:1 }}/>
              <div style={{ padding:"12px 16px", fontSize:8.5, color:"#1A1A1A", lineHeight:1.8, borderTop:"1px solid #111" }}>
                {DB.snares.length} snare models across {snareSeries.length} series
              </div>
            </aside>
            <main style={T.main}>
              <div style={{ marginBottom:18 }}>
                <div style={{ ...T.h1, marginBottom:6 }}>Snare Drums</div>
                <div style={{ fontSize:10, color:"#242424" }}>Recording Custom · Tour Custom · Stage Custom · Absolute Hybrid</div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:2, marginBottom: selSnare ? 20:0 }}>
                {filteredSnares.map(s => <SnareRow key={s.id} s={s} selected={selSnare} onClick={sn => setSelSnare(selSnare?.id===sn.id ? null : sn)} />)}
              </div>
              {selSnare && <div style={{ marginTop:14 }}><SnareDetail s={selSnare}/></div>}
            </main>
          </>
        )}

        {/* HARDWARE TAB */}
        {tab==="hardware" && (
          <main style={T.main}>
            <div style={{ marginBottom:20 }}>
              <div style={{ ...T.h1, marginBottom:6 }}>Hardware</div>
              <div style={{ fontSize:10, color:"#242424" }}>Pedals · Hi-Hat Stands · Snare Stands · Cymbal Stands · Packs</div>
            </div>
            <HardwareSection data={DB.hardware} />
          </main>
        )}

      </div>
    </div>
  );
}
