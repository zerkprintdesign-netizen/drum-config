import { useState, useEffect } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────

const SHELL_SERIES = [
  {
    id: "design",
    name: "Design Series",
    tier: "intermediate",
    tierLabel: "INTERMEDIATE",
    madeIn: "Oxnard, California",
    tagline: "Custom DNA. Wider Audience.",
    shell: "8-ply Maple (HVLT)",
    ply: 8,
    grainTech: "HVLT",
    wood: "100% N. American Hard Rock Maple",
    bearingEdge: "45° (toms) · 60° (BD/SD)",
    lugs: "Mini-Turret",
    hoops: "Triple-flange",
    mount: "STM Suspension",
    tuning: "True-Pitch® rods",
    snare: "MAG throw-off",
    hwColors: ["Chrome"],
    toneProfile: "Warm maple punch and healthy resonance. Full tonal spectrum for virtually every musical style.",
    finishes: [
      { id:"sg",  name:"Steel Grey Satin",    hex:"#6A6A72", type:"satin_lacquer" },
      { id:"ti",  name:"Titanium Satin",      hex:"#7A8088", type:"satin_lacquer" },
      { id:"bk",  name:"Black Satin",         hex:"#1C1C1C", type:"satin_lacquer" },
      { id:"wm",  name:"White Marine",        hex:"#E8E8E8", type:"finishply"    },
      { id:"bd",  name:"Black Diamond",       hex:"#1A1A1A", type:"finishply"    },
      { id:"gs",  name:"Gold Sparkle",        hex:"#C8A832", type:"sparkle"      },
      { id:"cs",  name:"Chrome Shadow",       hex:"#5A5A62", type:"finishply"    },
    ],
    packs: [
      { config:"4pc",  bd:"22×18", toms:"8×10 · 9×12", ft:"14×16", msrp:1799 },
      { config:"5pc",  bd:"22×18", toms:"8×10 · 9×12", ft:"14×16 · 16×16", msrp:1999 },
    ],
    tags: ["USA-made","Maple","HVLT","STM","True-Pitch","MAG"],
    notes: "Brings DW Custom Shop tech to a wider audience. UV-cured lacquer, Remo Suede outline logo heads, silver/white badge."
  },
  {
    id: "performance",
    name: "Performance Series",
    tier: "professional",
    tierLabel: "PROFESSIONAL",
    madeIn: "Oxnard, California",
    tagline: "Night After Night.",
    shell: "8-ply Maple or Birch (HVX)",
    ply: 8,
    grainTech: "HVX",
    wood: "N. American Maple or Heartwood Birch",
    bearingEdge: "45° (toms) · 60° (BD/SD)",
    lugs: "Quarter Turret",
    hoops: "Graduated hoops",
    mount: "STM Suspension",
    tuning: "True-Pitch® rods",
    snare: "MAG throw-off",
    hwColors: ["Chrome"],
    toneProfile: "HVX delivers a low, punchy fundamental with ample resonance. Maple is warm and projecting; Birch is tight and focused.",
    finishes: [
      { id:"to",  name:"Tobacco Satin Oil",   hex:"#4A2E18", type:"satin_oil"   },
      { id:"sn",  name:"Satin Natural",       hex:"#C49060", type:"satin_oil"   },
      { id:"bi",  name:"Black Ice",           hex:"#1A1A22", type:"finishply"   },
      { id:"ps",  name:"Pewter Sparkle",      hex:"#686878", type:"sparkle"     },
      { id:"gs",  name:"Gold Sparkle",        hex:"#C8A832", type:"sparkle"     },
      { id:"wm",  name:"White Marine",        hex:"#E8E8E8", type:"finishply"   },
      { id:"bg",  name:"Broken Glass",        hex:"#9098A0", type:"finishply"   },
    ],
    packs: [
      { config:"3pc",  bd:"22×14", toms:"9×13",                ft:"16×16",          msrp:1999 },
      { config:"4pc",  bd:"22×18", toms:"8×10 · 9×12",         ft:"16×16",          msrp:2599 },
      { config:"5pc",  bd:"22×18", toms:"8×10 · 9×12",         ft:"14×14 · 16×16",  msrp:2999 },
      { config:"6pc",  bd:"22×18", toms:"8×8 · 8×10 · 9×12",   ft:"14×14 · 16×16",  msrp:3499 },
    ],
    tags: ["USA-made","Maple","Birch","HVX","STM","True-Pitch","MAG"],
    notes: "Tony Royster Jr. signature series. Heads by Remo USA, DW-branded. Available in Maple or Birch."
  },
  {
    id: "collectors",
    name: "Collector's Series",
    tier: "flagship",
    tierLabel: "CUSTOM FLAGSHIP",
    madeIn: "California Custom Shop, Oxnard",
    tagline: "Begins With a Dream.",
    shell: "Maple SSC (9-ply) · Birch · Cherry · Hybrids",
    ply: "6–11 (by config)",
    grainTech: "SSC (VLT · HVLT · VLX · X-Shell per size)",
    wood: "Maple · Birch · Cherry · Mahogany · Exotic veneers",
    bearingEdge: "45° (toms) · 60° (BD/SD)",
    lugs: "Full Turret Lug (iconic circular)",
    hoops: "True Hoop™ (graduated)",
    mount: "STM Suspension",
    tuning: "True-Pitch® rods",
    snare: "MAG throw-off + 3-position butt plate",
    hwColors: ["Chrome","Black Nickel","Gold","Satin Black","Copper"],
    toneProfile: "The definitive DW sound — low fundamental, signature punch, warmth, maximum resonance. Every drum hand-tuned by John Good's team before shipment.",
    finishes: [
      { id:"bi",   name:"Black Ice FinishPly",      hex:"#1A1A22", type:"finishply"      },
      { id:"pg",   name:"Purple Glass FinishPly",   hex:"#4A2060", type:"finishply"      },
      { id:"bkgl", name:"Broken Glass FinishPly",   hex:"#9098A8", type:"finishply"      },
      { id:"lglz", name:"Lavender Glitz",           hex:"#9480B8", type:"sparkle"        },
      { id:"gms",  name:"Gold Mist Sparkle",        hex:"#C8A832", type:"sparkle"        },
      { id:"nlac", name:"Natural Gloss Lacquer",    hex:"#C49060", type:"lacquer"        },
      { id:"bklac","name":"Black Gloss Lacquer",    hex:"#181818", type:"lacquer"        },
      { id:"rb",   name:"Satin Regal Blue",         hex:"#2A3A6C", type:"satin_lacquer"  },
      { id:"tbur", name:"Tobacco Burst",            hex:"#4A2810", type:"burst"          },
      { id:"toil", name:"Tobacco Satin Oil",        hex:"#3E2210", type:"satin_oil"      },
      { id:"qm",   name:"Quilted Maple (Exotic)",   hex:"#B87840", type:"exotic_veneer"  },
      { id:"pad",  name:"Padauk (Exotic)",          hex:"#A83020", type:"exotic_veneer"  },
      { id:"ph",   name:"Purpleheart (Exotic)",     hex:"#6A2870", type:"exotic_veneer"  },
    ],
    packs: [
      { config:"3pc Custom",  bd:"22×18", toms:"9×12",             ft:"16×16",         msrp_from:3499,  note:"Entry config" },
      { config:"4pc Custom",  bd:"22×18", toms:"8×10 · 9×12",      ft:"16×16",         msrp_from:4499,  note:"Most popular" },
      { config:"5pc Custom",  bd:"22×18", toms:"8×10 · 9×12",      ft:"14×14 · 16×16", msrp_from:5499 },
      { config:"4pc Custom",  bd:"24×18", toms:"8×10 · 9×12",      ft:"16×16",         msrp_from:5999,  note:"24\" kick" },
      { config:"7pc Custom",  bd:"22×18", toms:"8×8 · 8×10 · 9×12",ft:"14×14 · 16×16", msrp_from:7499,  note:"Full kit incl. snare" },
    ],
    subSeries: [
      { name:"Jazz Series",        shell:"Maple & Gum, 7-ply",      tone:"Warm bebop-to-fusion. Balanced live & studio." },
      { name:"Classics Series",    shell:"Poplar & Maple hybrid",   tone:"Vintage tonality, focused 7-ply construction." },
      { name:"Aluminum + Maple",   shell:"Aircraft Al + Maple",     tone:"Metal attack with wood warmth. Big band era tone." },
      { name:"Maple & Mahogany",   shell:"7-ply hybrid",            tone:"Classic DW punch + dark Mahogany undertone." },
      { name:"Pure Cherry",        shell:"Rotary-cut Cherry, 7-ply","tone":"Balanced mid-range. Beloved by jazz/fusion players." },
    ],
    tags: ["USA Custom Shop","Maple","Birch","Cherry","Mahogany","SSC","True-Hoop","MAG","8–16wk lead time"],
    notes: "Fully custom-order. Every spec chosen by buyer. Hand-crafted one drum at a time. Lead time 8–16 weeks. John Good personally oversees shell selection."
  },
  {
    id: "dwe",
    name: "DWe Acoustic/Electronic",
    tier: "specialist",
    tierLabel: "SPECIALIST",
    madeIn: "Oxnard, California",
    tagline: "DW, Electrified.",
    shell: "9-ply Maple (VLT 333 config.)",
    ply: 9,
    grainTech: "VLT",
    wood: "100% N. American Hard Rock Maple",
    bearingEdge: "True bearing edge on each drum",
    lugs: "Graduated hoops",
    hoops: "Graduated hoops",
    mount: "STM Suspension",
    tuning: "Standard",
    snare: "digiMAG throw-off",
    hwColors: ["Chrome"],
    toneProfile: "Boutique-quality maple acoustic that converts instantly to a full wireless electronic kit. No cables required.",
    finishes: [
      { id:"mb",  name:"Midnight Blue Metallic", hex:"#1A2848", type:"metallic"      },
      { id:"sb",  name:"Satin Black",            hex:"#1C1C1C", type:"satin_lacquer" },
      { id:"nm",  name:"Natural Maple",          hex:"#C49060", type:"natural"       },
    ],
    electronics: {
      system:"DrumLink™ wireless",
      zones:"Up to 10 zones/drum · 16 velocity layers",
      hub:"DrumLink USB hub (low-latency wireless → MIDI)",
      software:"DW Soundworks (included)",
      extras:["Cross-stick pressure sensing","Pitch bend capability","Roland V-Cymbal compatible"]
    },
    packs: [
      { config:"4pc", bd:"20×14", toms:"9×12", ft:"12×14", snare:"5×14", msrp:3999, note:"Incl. DrumLink hub + DW Soundworks" },
      { config:"5pc", bd:"20×14", toms:"8×10 · 9×12", ft:"12×14", snare:"5×14", msrp:4999, note:"Incl. hub, software, audio interface" },
    ],
    tags: ["USA-made","Maple","Wireless","Electronic","Acoustic","DrumLink","Roland-compatible"],
    notes: "World's first acoustic/electronic convertible kit with wireless tech. First-ever wireless trigger system with no cable runs."
  }
];

const SNARES = [
  {
    series: "Collector's — Wood",
    strainer: "MAG throw-off",
    hoops: "3.0mm True Hoops",
    hwOptions: ["Chrome","Black Nickel","Gold","Satin Black","Copper"],
    models: [
      { id:"cs_m655",  name:'Maple SSC 6.5×14"',   material:"Maple SSC 11-ply",     hex:"#C49060", tone:"Rich, full, punchy. John Good's benchmark snare.",           msrp_from:699,  badge:"Studio Benchmark" },
      { id:"cs_m855",  name:'Maple SSC 8×14"',     material:"Maple SSC 11-ply",     hex:"#C49060", tone:"Deep power. Huge crack and projection.",                      msrp_from:749  },
      { id:"cs_b655",  name:'Birch 6.5×14"',       material:"Heartwood Birch 7-ply",hex:"#B8784A", tone:"Quick attack, tight decay. Session favourite.",               msrp_from:699  },
      { id:"cs_ch655", name:'Cherry 6.5×14"',      material:"Cherry 7-ply",         hex:"#8C3818", tone:"Balanced mid-range warmth. Musical and expressive.",          msrp_from:749  },
      { id:"cs_ph",    name:'Purpleheart 8×14"',   material:"Purpleheart 7-ply",    hex:"#6A2870", tone:"Dense, strong fundamental. Named for its vivid purple wood.", msrp_from:999,  badge:"Exotic" },
      { id:"cs_malum", name:'Maple/Al 6.5×14"',    material:"Maple + Aircraft Al",  hex:"#B0B0B8", tone:"Attack of metal + warmth of wood. Hybrid character.",         msrp_from:1295, badge:"Hybrid" },
      { id:"cs_cf",    name:'Carbon Fibre 6.5×14"',material:"Carbon Fibre",         hex:"#202020", tone:"Dry, precise, extremely light. Stealth aesthetics.",           msrp_from:1499, badge:"Ultra Premium" },
    ]
  },
  {
    series: "Collector's — Metal",
    strainer: "MAG throw-off",
    hoops: "3.0mm triple-flanged",
    shellThickness: "1.0mm",
    hwOptions: ["Chrome","Black Nickel","Gold","Satin Black","Copper"],
    models: [
      { id:"cs_ss655",    name:'Steel 6.5×14"',              material:"Stainless Steel 1mm",         hex:"#A8A8B0", tone:"Bright, cutting, explosive. Maximum projection.",          msrp:649 },
      { id:"cs_br655",    name:'Brass 6.5×14"',              material:"Brass 1mm",                   hex:"#C0952A", tone:"Full-bodied warm crack. Darker and richer than steel.",     msrp:699 },
      { id:"cs_br800",    name:'Brass 8×14"',                material:"Brass 1mm",                   hex:"#C0952A", tone:"Deep brass power. Huge warm crack.",                        msrp:749 },
      { id:"cs_brsb",     name:'Brass Satin Black 6.5×14"', material:"Brass 1mm (Satin Black coat)", hex:"#2A2218", tone:"Black coated. Same tone, stealth look.",                   msrp:749 },
      { id:"cs_al13",     name:'Aluminium 5.5×13"',         material:"Aluminium",                   hex:"#B8B8C0", tone:"Dry, focused, fast attack. Ideal side snare or piccolo.",   msrp:599, badge:"Side Snare" },
      { id:"cs_ti655",    name:'Titanium 6.5×14"',          material:"Titanium",                    hex:"#9898A8", tone:"Extreme projection, very bright. Harder, lighter than steel.",msrp:1299, badge:"Ultra Premium" },
    ]
  },
  {
    series: "Performance Series — Wood",
    strainer: "MAG throw-off",
    hoops: "Graduated hoops",
    hwOptions: ["Chrome"],
    models: [
      { id:"pf_m655",   name:'Maple HVX 6.5×14"',   material:"Maple HVX 8-ply",   hex:"#C49060", tone:"Classic HVX punch. Warm, powerful, versatile.",              msrp:449 },
      { id:"pf_b655",   name:'Birch HVX 6.5×14"',   material:"Birch HVX 8-ply",   hex:"#B8784A", tone:"Quick, tight, focused. Studio favourite at this price.",     msrp:449 },
      { id:"pf_bg",     name:'Maple Broken Glass',   material:"Maple HVX 8-ply",   hex:"#9098A0", tone:"Limited edition finish. Same HVX punch.",                    msrp:499 },
    ]
  },
  {
    series: "Design Series — Wood & Metal",
    strainer: "MAG throw-off",
    hoops: "Triple-flange",
    hwOptions: ["Chrome"],
    models: [
      { id:"ds_m600",  name:'Maple HVLT 6×14"',    material:"Maple HVLT 10-ply",hex:"#4A2810", tone:"Tobacco Burst. Warm, punchy. Great entry DW snare.",           msrp:399 },
      { id:"ds_m700",  name:'Maple HVLT 7×14"',    material:"Maple HVLT 10-ply",hex:"#7A8088", tone:"Titanium Satin LE. Deeper maple character.",                  msrp:499, badge:"Limited Ed." },
      { id:"ds_br655", name:'Brass 6.5×14"',       material:"Brass 1mm beaded", hex:"#2A2218", tone:"Black Nickel. Bead-reinforced. Impact-oriented snare.",        msrp:449 },
    ]
  },
  {
    series: "MFG True-Cast (2024)",
    strainer: "MAG throw-off",
    hoops: "3.0mm triple-flanged",
    hwOptions: ["Chrome","Black Nickel"],
    description: "DW's first true-cast aluminium snare — shell cast as a single seamless piece. Introduced 2024.",
    models: [
      { id:"mfg_tc",   name:'True-Cast Al 4×14" Piccolo',material:"Cast Aluminium (seamless)",hex:"#C0C0C8", tone:"Extreme focus, tight crack. Piccolo precision.",  msrp:799, badge:"New 2024" },
    ]
  }
];

const HARDWARE = {
  pedals: [
    { id:"dw3000s",  series:"3000",  label:"DWCP3000A",    type:"Single",  tier:"entry",    drive:"Single chain",         cam:"Fixed",                             price:119,  features:["Fixed steel baseplate","Memory locks","Solid footboard"] },
    { id:"dw3000d",  series:"3000",  label:"DWCP3002",     type:"Double",  tier:"entry",    drive:"Single chain",         cam:"Fixed",                             price:229,  features:["All 3000 features","Single post casting","Linkage included"] },
    { id:"dw5000as", series:"5000",  label:"DWCP5000AD4",  type:"Single",  tier:"mid",      drive:"Double chain",         cam:"Accelerator (D-shape — quicker)",   price:299,  features:["Delta II Ball Bearing Hinge","Floating Swivel Spring","Adj. footboard angle","Interchangeable beater"] },
    { id:"dw5000ts", series:"5000",  label:"DWCP5000TD4",  type:"Single",  tier:"mid",      drive:"Double chain",         cam:"Turbo (round — smooth/traditional)",price:299,  features:["Delta II Ball Bearing Hinge","Floating Swivel Spring","Adj. footboard angle","Interchangeable beater"] },
    { id:"dw5002ad", series:"5000",  label:"DWCP5002AD4",  type:"Double",  tier:"mid",      drive:"Double chain",         cam:"Accelerator",                       price:529,  features:["All 5000AD4 features","Single post casting","Precision linkage","Nylon carry case"] },
    { id:"dw9000s",  series:"9000",  label:"DWCP9000",     type:"Single",  tier:"flagship", drive:"Double chain / Nylon", cam:"EZ Adjust — Accel ↔ Turbo infinite", price:399, features:["Free-Floating Rotor Drive","Floating Swivel Spring","EZ Adjust Cam","Tri-Pivot Toe Clamp (Pat.#8330032)","Non-Slip Rubber Base","Aircraft-Al Universal Assembly","Ball-bearing hinge","Memory locks","Strap included","Clip & Drum Key"] },
    { id:"dw9002d",  series:"9000",  label:"DWCP9002",     type:"Double",  tier:"flagship", drive:"Double chain / Nylon", cam:"EZ Adjust — infinite",               price:599, features:["All 9000 features x2","Single Post Casting (Pat.#5396826)","Red U-Joint linkage","Nylon carry case"] },
    { id:"dw9002xf", series:"9000",  label:"DWCP9002XF",   type:"Double XF",tier:"flagship",drive:"Double chain / Nylon", cam:"EZ Adjust — infinite",               price:649, features:["All 9002 features","Extended footboard (+1\")","Preferred by heel-toe players"] },
    { id:"mfg_dd",   series:"MFG",   label:"DW MFG Direct",type:"Single",  tier:"ultra",    drive:"Direct drive",         cam:"Billet Al machined, interchangeable", price:799, features:["Billet aircraft aluminium","Direct drive rotor","Interchangeable cam profiles","Multiple footboard options","Micro-adjustable everything"] },
  ],
  hihatStands: [
    { id:"dw3500a",  series:"3000", label:"DWCP3500A", legs:3, tier:"entry",    drive:"Chain",              price:129, features:["Fixed steel baseplate","Memory locks","Tube joints"] },
    { id:"dw3502a",  series:"3000", label:"DWCP3502A", legs:2, tier:"entry",    drive:"Chain",              price:139, features:["2-leg for double-pedal clearance","Memory locks"] },
    { id:"dw5500td", series:"5000", label:"DWCP5500TD",legs:3, tier:"mid",      drive:"Chain (Turbo)",      price:249, features:["Heavy-duty thick tubing","Spring-release footboard","Memory locks"] },
    { id:"dw5500d",  series:"5000", label:"DWCP5500D", legs:2, tier:"mid",      drive:"Chain",              price:259, features:["2-leg double-pedal","Spring-release footboard","Memory locks"] },
    { id:"dw6500ul", series:"6000", label:"DWCP6500UL",legs:2, tier:"mid",      drive:"Chain",              price:219, features:["Flush/flat base — retro design","Ultra-light (<6 lbs)","Memory locks"], note:"6000 Series retro/ultralight line" },
    { id:"dw9500",   series:"9000", label:"DWCP9500TB",legs:3, tier:"flagship", drive:"Double Eccentric Cam",price:349, features:["Patented Double Eccentric Cam","Infinite locking spring tension","Unibody folding footboard","Lateral cymbal seat","Heavy-gauge tubing","Memory locks","Secondary tilter lock"] },
    { id:"dw9502",   series:"9000", label:"DWCP9502TB",legs:2, tier:"flagship", drive:"Double Eccentric Cam",price:359, features:["All 9500 features","2-leg for double-pedal / open hand","Independent leg positioning"] },
  ],
  snareStands: [
    { id:"dw3300a", series:"3000", label:"DWCP3300A", tier:"entry",    tilter:"Glide Tilter",               height:"14–18\"", price:89,  features:["Double-braced","Glide Tilter basket","3 rubber arms"] },
    { id:"dw5300a", series:"5000", label:"DWCP5300A", tier:"mid",      tilter:"Toothless infinite",         height:"14.5–21\"",price:139, features:["Heavy-duty double-braced","Toothless tilter","Memory locks","Thick tubing"] },
    { id:"dw9300",  series:"9000", label:"DWCP9300AL",tier:"flagship", tilter:"Infinite adjustable",        height:"16–24\"", price:219, features:["Extra-wide height range","Memory locks","Secondary tilter lock","Large reset handles","Aircraft aluminium"] },
  ],
  cymbalStands: [
    { id:"dw3700",  series:"3000", label:"DWCP3700A Straight", type:"straight", tier:"entry",    price:89  },
    { id:"dw3710",  series:"3000", label:"DWCP3710A Boom",     type:"boom",     tier:"entry",    price:99  },
    { id:"dw5700",  series:"5000", label:"DWCP5700A Straight", type:"straight", tier:"mid",      price:149 },
    { id:"dw5710",  series:"5000", label:"DWCP5710A Boom",     type:"boom",     tier:"mid",      price:169 },
    { id:"dw5791",  series:"5000", label:"DWCP5791 Tom/Cymbal",type:"combo",    tier:"mid",      price:189, note:"STM-compatible combo stand" },
    { id:"dw9700",  series:"9000", label:"DWCP9700 Straight",  type:"straight", tier:"flagship", price:229 },
    { id:"dw9710",  series:"9000", label:"DWCP9710 Boom",      type:"boom",     tier:"flagship", price:249 },
  ]
};

const TECH = [
  { id:"SSC",   name:"SSC",    full:"Specialized Shell Configuration",  icon:"⬡", desc:"John Good's signature system: each drum size receives its optimal grain orientation (VLT, HVLT, VLX, X-Shell). Results in harmonic balance across the full kit.", usedOn:"Collector's Series (Maple)" },
  { id:"HVX",   name:"HVX",   full:"Horizontal Vertical X-ply",         icon:"✕", desc:"Horizontal, vertical and diagonal (X) plies combined. Lowers fundamental pitch maximally — signature DW punch, warmth and resonance.", usedOn:"Performance Series" },
  { id:"HVLT",  name:"HVLT",  full:"Horizontal Vertical Low Timbre",    icon:"≡", desc:"H outer ply + all-V remaining plies. Classic maple tone and punch with healthy resonance.", usedOn:"Design Series (8-ply toms), some Collector's sizes" },
  { id:"VLT",   name:"VLT",   full:"Vertical Low Timbre",               icon:"∥", desc:"All plies cut vertically. Reduces tension on shell, provides low-end punch with maximum resonance and attack.", usedOn:"Collector's 10\"–13\" toms, DWe" },
  { id:"VLX",   name:"VLX",   full:"Vertical Low Timbre X-ply",         icon:"⋉", desc:"Vertical + diagonal (X) plies. Used on larger tom/BD sizes for deeper fundamentals.", usedOn:"Collector's 16\"–18\" toms and 22\"+ bass drums" },
  { id:"STM",   name:"STM",   full:"Suspension Tom Mount",              icon:"◎", desc:"Patent #5520083. No washers/grommets around lug rod receiver — shell vibrates completely free. Eliminates choking, stabilises tuning.", usedOn:"All DW kits" },
  { id:"TP",    name:"True-Pitch", full:"True-Pitch® Tension Rods",     icon:"⌇", desc:"5mm thread = ~20% more threads/mm than industry standard (1 thread per 0.8mm vs 1.05mm). Finer, more precise tuning than any other production brand.", usedOn:"All DW kits" },
  { id:"MAG",   name:"MAG",   full:"Magnetic Assisted Gear Throw-Off",  icon:"⚙", desc:"Magnetic force assists the throw-off — smooth, positive engage/disengage with no clunking. The most reliable snare strainer in production drums.", usedOn:"All DW snare drums" },
  { id:"EZCam", name:"EZ Cam",full:"EZ Adjust Cam",                    icon:"◑", desc:"Morph between Accelerator (quick D-shape cam) and Turbo (smooth round cam) styles — or anywhere between — with a simple tool-free adjustment.", usedOn:"9000 Series pedals" },
  { id:"FRD",   name:"FRD",   full:"Free-Floating Rotor Drive",        icon:"⊙", desc:"Pedal shaft turns independently of rotor. Energy transfers straight from footboard to beater with minimal friction. Ball bearings throughout.", usedOn:"9000 Series pedals" },
  { id:"DEC",   name:"DEC",   full:"Double Eccentric Cam (hi-hat)",    icon:"◉", desc:"Patented hi-hat cam that amplifies cymbal movement relative to footboard travel — dramatically increases sensitivity.", usedOn:"9000 Series hi-hat stands" },
  { id:"3PT",   name:"3-Pivot",full:"Tri-Pivot Toe Clamp",             icon:"△", desc:"Patent #8330032. Three self-aligning rubber pads grip any diameter counter hoop. Rock-solid, no-slip pedal-to-drum connection.", usedOn:"9000 Series pedals" },
];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const TIER_STYLES = {
  intermediate: { label:"INTERMEDIATE", bg:"#1C2838", text:"#4A9EDB", border:"#2A3D58" },
  professional:  { label:"PROFESSIONAL", bg:"#1E2C18", text:"#6ABF4A", border:"#2E4428" },
  flagship:     { label:"CUSTOM FLAGSHIP", bg:"#2A1C10", text:"#E8A232", border:"#4A3018" },
  specialist:   { label:"SPECIALIST",    bg:"#221828", text:"#B87CE0", border:"#3A2848" },
  entry:        { label:"ENTRY",         bg:"#1C2020", text:"#4ABFB0", border:"#2A3838" },
  mid:          { label:"MID",           bg:"#1A1E28", text:"#6888CC", border:"#28304A" },
  ultra:        { label:"ULTRA",         bg:"#1C1010", text:"#E04040", border:"#3A1818" },
};

const HARDWARE_TIER_COLORS = {
  entry: "#4ABFB0", mid: "#6888CC", flagship: "#E8A232", ultra: "#E04040"
};

function FinishSwatch({ finish, selected, onClick }) {
  const isSparkle = finish.type === "sparkle" || finish.type === "exotic_veneer" || finish.type === "burst";
  return (
    <button
      onClick={onClick}
      title={finish.name}
      style={{
        width: 28, height: 28, borderRadius: "50%",
        border: selected ? "2px solid #E8A232" : "2px solid #333",
        background: isSparkle
          ? `radial-gradient(circle at 35% 35%, ${finish.hex}EE, ${finish.hex}88)`
          : finish.hex,
        cursor: "pointer",
        outline: selected ? "2px solid #E8A23244" : "none",
        outlineOffset: 2,
        transition: "transform 0.15s",
        transform: selected ? "scale(1.15)" : "scale(1)",
        flexShrink: 0,
      }}
    />
  );
}

function TierBadge({ tier }) {
  const s = TIER_STYLES[tier] || TIER_STYLES.entry;
  return (
    <span style={{
      fontSize: 10, fontFamily:"'IBM Plex Mono', monospace", letterSpacing:"0.12em",
      fontWeight:700, padding:"3px 8px", borderRadius:2,
      background: s.bg, color: s.text, border: `1px solid ${s.border}`,
    }}>{s.label}</span>
  );
}

function Tag({ children }) {
  return (
    <span style={{
      fontSize:10, fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.08em",
      padding:"2px 7px", borderRadius:2, background:"#1A1A1A",
      color:"#888", border:"1px solid #2A2A2A", whiteSpace:"nowrap",
    }}>{children}</span>
  );
}

// ─── SHELL CARD ──────────────────────────────────────────────────────────────

function ShellCard({ series, open, onToggle }) {
  const [finish, setFinish] = useState(series.finishes[0]);

  return (
    <div style={{
      background:"#101010", border: open ? "1px solid #E8A23244" : "1px solid #1E1E1E",
      borderRadius:4, overflow:"hidden", transition:"border-color 0.2s",
    }}>
      {/* Header */}
      <div
        onClick={onToggle}
        style={{
          display:"flex", alignItems:"center", gap:16, padding:"18px 20px",
          cursor:"pointer", userSelect:"none",
          background: open ? "#0D0D0D" : "transparent",
        }}
      >
        {/* Colour preview */}
        <div style={{
          width:42, height:42, borderRadius:3, flexShrink:0,
          background: finish.type==="sparkle"
            ? `radial-gradient(circle at 35% 35%, ${finish.hex}FF, ${finish.hex}66)`
            : finish.hex,
          border:"1px solid #2A2A2A",
        }}/>
        <div style={{flex:1, minWidth:0}}>
          <div style={{display:"flex", alignItems:"center", gap:10, flexWrap:"wrap", rowGap:6}}>
            <span style={{fontFamily:"'Cormorant Garamond',serif", fontSize:20, color:"#F0EAE0", fontWeight:600}}>
              {series.name}
            </span>
            <TierBadge tier={series.tier}/>
          </div>
          <div style={{fontSize:12, color:"#666", fontFamily:"'IBM Plex Mono',monospace", marginTop:4}}>
            {series.shell} · {series.madeIn}
          </div>
        </div>
        <div style={{color:"#444", fontSize:18, transition:"transform 0.2s", transform: open ? "rotate(90deg)":"rotate(0deg)"}}>▶</div>
      </div>

      {/* Expanded */}
      {open && (
        <div style={{padding:"0 20px 20px", borderTop:"1px solid #1A1A1A"}}>

          <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginTop:18}}>

            {/* Left col — spec sheet */}
            <div>
              <div style={{fontSize:11, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.12em", marginBottom:10}}>SHELL SPEC</div>
              {[
                ["Wood",         series.wood],
                ["Construction", series.grainTech + " — " + series.shell.split("(")[1]?.replace(")","").trim() || series.grainTech],
                ["Bearing Edges",series.bearingEdge],
                ["Lugs",         series.lugs],
                ["Hoops",        series.hoops],
                ["Tom Mount",    series.mount],
                ["Tuning",       series.tuning],
                ["Snare Mech",   series.snare],
                ["Origin",       series.madeIn],
                ["HW Colours",   series.hwColors.join(" · ")],
              ].map(([k,v]) => v && (
                <div key={k} style={{display:"flex", gap:8, padding:"5px 0", borderBottom:"1px solid #161616", alignItems:"flex-start"}}>
                  <div style={{fontSize:11, fontFamily:"'IBM Plex Mono',monospace", color:"#555", width:90, flexShrink:0}}>{k}</div>
                  <div style={{fontSize:12, color:"#C0B8A8"}}>{v}</div>
                </div>
              ))}
            </div>

            {/* Right col — finish & packs */}
            <div>
              {/* Finish swatches */}
              <div style={{fontSize:11, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.12em", marginBottom:10}}>FINISH — {finish.name.toUpperCase()}</div>
              <div style={{display:"flex", flexWrap:"wrap", gap:8, marginBottom:16}}>
                {series.finishes.map(f => (
                  <FinishSwatch key={f.id} finish={f} selected={finish.id===f.id} onClick={()=>setFinish(f)}/>
                ))}
              </div>
              <div style={{fontSize:11, color:"#555", fontFamily:"'IBM Plex Mono',monospace", marginBottom:18}}>
                {finish.type.replace("_"," ").toUpperCase()} · {finish.hex}
              </div>

              {/* Shell packs */}
              <div style={{fontSize:11, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.12em", marginBottom:10}}>SHELL PACKS</div>
              {series.packs.map((p,i) => (
                <div key={i} style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start",
                  padding:"8px 0", borderBottom:"1px solid #161616"}}>
                  <div>
                    <span style={{fontSize:13, fontFamily:"'IBM Plex Mono',monospace", color:"#D0C8B8", fontWeight:600}}>{p.config}</span>
                    <div style={{fontSize:11, color:"#666", marginTop:3}}>
                      {p.bd && `BD ${p.bd}`}{p.toms && ` · T ${p.toms}`}{p.ft && ` · FT ${p.ft}`}
                    </div>
                    {p.note && <div style={{fontSize:10, color:"#E8A23288", marginTop:2}}>{p.note}</div>}
                  </div>
                  <div style={{textAlign:"right"}}>
                    <span style={{fontSize:14, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace"}}>
                      {p.msrp_from ? `from $${p.msrp_from.toLocaleString()}` : `$${p.msrp?.toLocaleString()}`}
                    </span>
                  </div>
                </div>
              ))}

              {/* Tone profile */}
              <div style={{marginTop:16, padding:"10px 14px", background:"#0A0A0A", borderRadius:3, borderLeft:"2px solid #E8A23244"}}>
                <div style={{fontSize:10, color:"#666", fontFamily:"'IBM Plex Mono',monospace", marginBottom:5}}>TONE PROFILE</div>
                <div style={{fontSize:12, color:"#9A9080", lineHeight:1.6}}>{series.toneProfile}</div>
              </div>

              {/* Sub-series if available */}
              {series.subSeries && (
                <>
                  <div style={{fontSize:11, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.12em", marginTop:16, marginBottom:8}}>SUB-SERIES</div>
                  {series.subSeries.map(s => (
                    <div key={s.name} style={{padding:"6px 0", borderBottom:"1px solid #161616"}}>
                      <div style={{fontSize:12, color:"#C0B0A0", fontWeight:600}}>{s.name}</div>
                      <div style={{fontSize:11, color:"#666"}}>{s.shell}</div>
                      <div style={{fontSize:11, color:"#7A7068", marginTop:2, fontStyle:"italic"}}>{s.tone}</div>
                    </div>
                  ))}
                </>
              )}

              {/* Electronics if DWe */}
              {series.electronics && (
                <>
                  <div style={{fontSize:11, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.12em", marginTop:16, marginBottom:8}}>ELECTRONICS (DrumLink™)</div>
                  {Object.entries(series.electronics).filter(([k])=>k!=="extras").map(([k,v])=>(
                    <div key={k} style={{display:"flex", gap:8, padding:"4px 0", borderBottom:"1px solid #161616"}}>
                      <div style={{fontSize:11, color:"#555", fontFamily:"'IBM Plex Mono',monospace", width:72, flexShrink:0, textTransform:"capitalize"}}>{k}</div>
                      <div style={{fontSize:11, color:"#B0A898"}}>{v}</div>
                    </div>
                  ))}
                  {series.electronics.extras.map(e=>(
                    <div key={e} style={{fontSize:11, color:"#666", padding:"2px 0"}}>· {e}</div>
                  ))}
                </>
              )}
            </div>
          </div>

          {/* Tags */}
          <div style={{display:"flex", flexWrap:"wrap", gap:6, marginTop:16}}>
            {series.tags.map(t=><Tag key={t}>{t}</Tag>)}
          </div>
          {series.notes && (
            <div style={{fontSize:11, color:"#555", marginTop:10, lineHeight:1.6}}>{series.notes}</div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── SNARE SECTION ───────────────────────────────────────────────────────────

function SnareSection({ group }) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{background:"#0E0E0E", border:"1px solid #1E1E1E", borderRadius:4, overflow:"hidden", marginBottom:6}}>
      <div onClick={()=>setOpen(!open)} style={{
        display:"flex", justifyContent:"space-between", alignItems:"center",
        padding:"14px 18px", cursor:"pointer",
      }}>
        <div>
          <span style={{fontFamily:"'Cormorant Garamond',serif", fontSize:18, color:"#F0EAE0"}}>{group.series}</span>
          {group.description && <div style={{fontSize:11, color:"#555", marginTop:2}}>{group.description}</div>}
        </div>
        <div style={{display:"flex", alignItems:"center", gap:12}}>
          <span style={{fontSize:11, color:"#555", fontFamily:"'IBM Plex Mono',monospace"}}>{group.models.length} models</span>
          <span style={{color:"#444", transition:"transform 0.2s", display:"inline-block", transform:open?"rotate(90deg)":"rotate(0deg)"}}>▶</span>
        </div>
      </div>

      {open && (
        <div style={{borderTop:"1px solid #1A1A1A"}}>
          {/* Group specs */}
          <div style={{display:"flex", gap:20, padding:"10px 18px", background:"#080808", flexWrap:"wrap"}}>
            {[["Strainer",group.strainer],["Hoops",group.hoops],["Shell",group.shellThickness],["HW Options",group.hwOptions?.join(" · ")]].map(([k,v])=>v&&(
              <div key={k} style={{fontSize:11, color:"#666", fontFamily:"'IBM Plex Mono',monospace"}}>
                <span style={{color:"#444"}}>{k}: </span>{v}
              </div>
            ))}
          </div>

          {/* Models */}
          <div style={{padding:"0 18px 18px"}}>
            {group.models.map(m => (
              <div key={m.id} style={{display:"flex", gap:14, alignItems:"flex-start", padding:"12px 0", borderBottom:"1px solid #131313"}}>
                <div style={{width:32, height:32, borderRadius:"50%", background:m.hex, border:"1px solid #2A2A2A", flexShrink:0, marginTop:4}}/>
                <div style={{flex:1}}>
                  <div style={{display:"flex", alignItems:"center", gap:8, flexWrap:"wrap"}}>
                    <span style={{fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color:"#D0C8B8"}}>{m.name}</span>
                    {m.badge && (
                      <span style={{fontSize:10, padding:"1px 7px", borderRadius:2, background:"#1A1210", color:"#E8A232", border:"1px solid #3A2810"}}>{m.badge}</span>
                    )}
                  </div>
                  <div style={{fontSize:11, color:"#666", marginTop:2}}>{m.material}</div>
                  <div style={{fontSize:11, color:"#7A7068", marginTop:3, fontStyle:"italic"}}>{m.tone}</div>
                </div>
                <div style={{textAlign:"right", flexShrink:0}}>
                  <div style={{fontSize:14, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace"}}>
                    {m.msrp_from ? `from $${m.msrp_from}` : `$${m.msrp}`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── HARDWARE TABLE ──────────────────────────────────────────────────────────

function HwRow({ item, type }) {
  const [open, setOpen] = useState(false);
  const tier = item.tier;
  const col = HARDWARE_TIER_COLORS[tier] || "#888";
  return (
    <>
      <tr onClick={()=>setOpen(!open)} style={{cursor:"pointer", borderBottom:"1px solid #161616", transition:"background 0.15s",background:open?"#0D0D0D":"transparent"}}>
        <td style={{padding:"10px 12px", fontFamily:"'IBM Plex Mono',monospace", fontSize:12, color:"#D0C8B8"}}>{item.label}</td>
        <td style={{padding:"10px 12px"}}>
          <span style={{fontSize:10, padding:"2px 7px", borderRadius:2, background:"#111", color:col, border:`1px solid ${col}44`}}>{tier.toUpperCase()}</span>
        </td>
        {type==="pedal" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.type}</td>}
        {type==="pedal" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.drive}</td>}
        {type==="hihat" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.legs}-leg</td>}
        {type==="hihat" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.drive}</td>}
        {type==="snare" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.tilter}</td>}
        {type==="snare" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.height}</td>}
        {type==="cymbal" && <td style={{padding:"10px 12px", fontSize:11, color:"#666"}}>{item.type}</td>}
        <td style={{padding:"10px 12px", fontFamily:"'IBM Plex Mono',monospace", fontSize:13, color:"#E8A232", textAlign:"right"}}>${item.price}</td>
        <td style={{padding:"10px 6px", color:"#444", fontSize:13, transition:"transform 0.2s", transform:open?"rotate(90deg)":"rotate(0)"}}>▶</td>
      </tr>
      {open && item.features && (
        <tr style={{background:"#0A0A0A"}}>
          <td colSpan={7} style={{padding:"10px 18px 14px"}}>
            <div style={{display:"flex", flexWrap:"wrap", gap:8}}>
              {item.features.map(f=>(
                <div key={f} style={{fontSize:11, color:"#777", padding:"3px 8px", background:"#141414", borderRadius:2, border:"1px solid #1E1E1E"}}>· {f}</div>
              ))}
            </div>
            {item.cam && <div style={{fontSize:11, color:"#666", marginTop:8, fontFamily:"'IBM Plex Mono',monospace"}}>Cam: {item.cam}</div>}
            {item.note && <div style={{fontSize:11, color:"#555", marginTop:4, fontStyle:"italic"}}>{item.note}</div>}
          </td>
        </tr>
      )}
    </>
  );
}

// ─── TECH GRID ───────────────────────────────────────────────────────────────

function TechCard({ tech }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      onClick={()=>setOpen(!open)}
      style={{
        background:"#0E0E0E", border: open ? "1px solid #E8A23266":"1px solid #1A1A1A",
        borderRadius:4, padding:16, cursor:"pointer", transition:"border-color 0.2s",
      }}
    >
      <div style={{display:"flex", alignItems:"flex-start", gap:12}}>
        <div style={{fontSize:22, lineHeight:1}}>{tech.icon}</div>
        <div style={{flex:1}}>
          <div style={{display:"flex", alignItems:"center", gap:10, flexWrap:"wrap"}}>
            <span style={{fontFamily:"'IBM Plex Mono',monospace", fontSize:14, color:"#E8A232", fontWeight:700}}>{tech.name}</span>
            <span style={{fontSize:10, color:"#555", fontFamily:"'IBM Plex Mono',monospace"}}>{tech.id}</span>
          </div>
          <div style={{fontSize:11, color:"#888", marginTop:2}}>{tech.full}</div>
          {open && (
            <>
              <div style={{fontSize:12, color:"#9A9080", marginTop:8, lineHeight:1.65}}>{tech.desc}</div>
              <div style={{fontSize:11, color:"#555", marginTop:6}}><span style={{color:"#666"}}>Used on: </span>{tech.usedOn}</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function DWBrowser() {
  const [tab, setTab] = useState("shells");
  const [openShell, setOpenShell] = useState("design");
  const [tierFilter, setTierFilter] = useState("all");
  const [hwSection, setHwSection] = useState("pedals");

  const tiers = ["all","intermediate","professional","flagship","specialist"];

  const filteredShells = tierFilter === "all"
    ? SHELL_SERIES
    : SHELL_SERIES.filter(s => s.tier === tierFilter);

  const tabs = [
    { id:"shells",  label:"SHELL SERIES" },
    { id:"snares",  label:"SNARE DRUMS"  },
    { id:"hardware",label:"HARDWARE"     },
    { id:"tech",    label:"TECHNOLOGY"   },
  ];

  return (
    <div style={{
      background:"#070707", minHeight:"100vh", color:"#C0B8A8",
      fontFamily:"'IBM Plex Mono', monospace",
    }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=IBM+Plex+Mono:wght@300;400;600;700&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width:4px; } ::-webkit-scrollbar-track { background:#0A0A0A; }
        ::-webkit-scrollbar-thumb { background:#2A2A2A; border-radius:2px; }
        table { border-collapse:collapse; width:100%; }
      `}</style>

      {/* Header */}
      <div style={{background:"#000", borderBottom:"1px solid #1A1A1A", padding:"24px 32px"}}>
        <div style={{maxWidth:1100, margin:"0 auto", display:"flex", alignItems:"flex-end", justifyContent:"space-between", flexWrap:"wrap", gap:16}}>
          <div>
            <div style={{fontSize:11, color:"#555", letterSpacing:"0.2em", marginBottom:6}}>DRUM WORKSHOP · EST. 1972 · OXNARD, CALIFORNIA</div>
            <h1 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:38, fontWeight:700, margin:0, letterSpacing:"0.03em", color:"#F4EEE4"}}>
              DW Drums
            </h1>
            <div style={{fontSize:11, color:"#E8A232", letterSpacing:"0.15em", marginTop:4}}>PRODUCT DATABASE — 2024/25</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11, color:"#444"}}>The Wood Whisperer</div>
            <div style={{fontSize:13, color:"#888", fontFamily:"'Cormorant Garamond',serif", fontStyle:"italic"}}>John Good · Director of Shell Mfg.</div>
            <div style={{fontSize:11, color:"#333", marginTop:4}}>USA · Custom Shop</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{background:"#000", borderBottom:"1px solid #1A1A1A"}}>
        <div style={{maxWidth:1100, margin:"0 auto", display:"flex", gap:0}}>
          {tabs.map(t => (
            <button key={t.id} onClick={()=>setTab(t.id)} style={{
              padding:"14px 22px", border:"none", cursor:"pointer",
              background:"transparent", fontFamily:"'IBM Plex Mono',monospace",
              fontSize:11, letterSpacing:"0.12em", fontWeight: tab===t.id ? 700 : 400,
              color: tab===t.id ? "#E8A232" : "#444",
              borderBottom: tab===t.id ? "2px solid #E8A232" : "2px solid transparent",
              transition:"color 0.2s",
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{maxWidth:1100, margin:"0 auto", padding:"28px 24px"}}>

        {/* ── SHELLS TAB ── */}
        {tab === "shells" && (
          <div>
            <div style={{display:"flex", gap:8, marginBottom:20, flexWrap:"wrap"}}>
              {tiers.map(t => (
                <button key={t} onClick={()=>setTierFilter(t)} style={{
                  padding:"6px 14px", border:`1px solid ${tierFilter===t?"#E8A232":"#222"}`,
                  background: tierFilter===t ? "#1A1208":"transparent",
                  color: tierFilter===t ? "#E8A232":"#555",
                  borderRadius:2, cursor:"pointer", fontSize:11,
                  fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.08em",
                  transition:"all 0.15s",
                }}>
                  {t.toUpperCase()}
                  <span style={{color:"#333", marginLeft:6}}>{t==="all"?SHELL_SERIES.length:SHELL_SERIES.filter(s=>s.tier===t).length}</span>
                </button>
              ))}
            </div>
            <div style={{display:"flex", flexDirection:"column", gap:8}}>
              {filteredShells.map(s => (
                <ShellCard
                  key={s.id}
                  series={s}
                  open={openShell === s.id}
                  onToggle={()=>setOpenShell(openShell===s.id ? null : s.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── SNARES TAB ── */}
        {tab === "snares" && (
          <div>
            <div style={{fontSize:11, color:"#555", marginBottom:18, lineHeight:1.8}}>
              DW snares span Design, Performance, and Collector's Series — covering every material, tone character, and budget.
              All feature the <span style={{color:"#E8A232"}}>MAG throw-off</span> and <span style={{color:"#E8A232"}}>True-Pitch® rods</span>.
            </div>
            {SNARES.map(g => <SnareSection key={g.series} group={g}/>)}
          </div>
        )}

        {/* ── HARDWARE TAB ── */}
        {tab === "hardware" && (
          <div>
            <div style={{display:"flex", gap:8, marginBottom:20}}>
              {[["pedals","PEDALS"],["hihatStands","HI-HAT STANDS"],["snareStands","SNARE STANDS"],["cymbalStands","CYMBAL STANDS"]].map(([k,l])=>(
                <button key={k} onClick={()=>setHwSection(k)} style={{
                  padding:"6px 14px", border:`1px solid ${hwSection===k?"#E8A232":"#222"}`,
                  background:hwSection===k?"#1A1208":"transparent",
                  color:hwSection===k?"#E8A232":"#555",
                  borderRadius:2, cursor:"pointer", fontSize:11,
                  fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.08em",
                  transition:"all 0.15s",
                }}>{l}</button>
              ))}
            </div>

            {/* Tier legend */}
            <div style={{display:"flex", gap:12, marginBottom:16, flexWrap:"wrap"}}>
              {Object.entries(HARDWARE_TIER_COLORS).map(([t,c])=>(
                <div key={t} style={{display:"flex", alignItems:"center", gap:5, fontSize:10, color:"#555"}}>
                  <div style={{width:8, height:8, borderRadius:"50%", background:c}}/>
                  {t.toUpperCase()}
                </div>
              ))}
            </div>

            <div style={{overflowX:"auto"}}>
              <table>
                <thead>
                  <tr style={{borderBottom:"1px solid #1E1E1E"}}>
                    {hwSection==="pedals" && <>
                      <th style={th}>Model</th><th style={th}>Tier</th>
                      <th style={th}>Type</th><th style={th}>Drive</th>
                      <th style={{...th,textAlign:"right"}}>MSRP</th><th style={{...th,width:24}}/>
                    </>}
                    {hwSection==="hihatStands" && <>
                      <th style={th}>Model</th><th style={th}>Tier</th>
                      <th style={th}>Legs</th><th style={th}>Drive</th>
                      <th style={{...th,textAlign:"right"}}>MSRP</th><th style={{...th,width:24}}/>
                    </>}
                    {hwSection==="snareStands" && <>
                      <th style={th}>Model</th><th style={th}>Tier</th>
                      <th style={th}>Tilter</th><th style={th}>Height</th>
                      <th style={{...th,textAlign:"right"}}>MSRP</th><th style={{...th,width:24}}/>
                    </>}
                    {hwSection==="cymbalStands" && <>
                      <th style={th}>Model</th><th style={th}>Tier</th>
                      <th style={th}>Type</th><th style={th}/>
                      <th style={{...th,textAlign:"right"}}>MSRP</th><th style={{...th,width:24}}/>
                    </>}
                  </tr>
                </thead>
                <tbody>
                  {HARDWARE[hwSection].map(item => (
                    <HwRow
                      key={item.id} item={item}
                      type={hwSection==="pedals"?"pedal":hwSection==="hihatStands"?"hihat":hwSection==="snareStands"?"snare":"cymbal"}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* 5000 Pack callout */}
            {hwSection==="pedals" && (
              <div style={{marginTop:18, padding:"14px 18px", background:"#0C0C08", border:"1px solid #2A2010", borderRadius:3}}>
                <div style={{fontSize:11, color:"#E8A232", letterSpacing:"0.12em", marginBottom:6}}>HARDWARE PACK — DW 5000PK5</div>
                <div style={{fontSize:12, color:"#888"}}>5000AD4 single pedal · 5500TD 2-leg hi-hat · 5300 snare stand · 5700 straight cymbal stand · 5791 combo tom/cymbal stand ×2</div>
                <div style={{fontSize:16, color:"#E8A232", fontFamily:"'IBM Plex Mono',monospace", marginTop:8}}>$899</div>
              </div>
            )}
          </div>
        )}

        {/* ── TECH TAB ── */}
        {tab === "tech" && (
          <div>
            <div style={{fontSize:11, color:"#555", marginBottom:18, lineHeight:1.8}}>
              DW holds more drum-related patents than any other manufacturer.
              Click any card to expand details. Technologies shared across series are noted below.
            </div>
            <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(300px, 1fr))", gap:8}}>
              {TECH.map(t => <TechCard key={t.id} tech={t}/>)}
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <div style={{borderTop:"1px solid #111", padding:"16px 32px", maxWidth:1100, margin:"0 auto"}}>
        <div style={{fontSize:10, color:"#333", textAlign:"center", letterSpacing:"0.1em"}}>
          DW DRUMS DATABASE · OXNARD, CALIFORNIA · PRICES ARE MSRP USD · CUSTOM SHOP PRICES VARY BY SPECIFICATION
        </div>
      </div>
    </div>
  );
}

const th = {
  padding:"8px 12px", textAlign:"left", fontSize:10,
  fontFamily:"'IBM Plex Mono',monospace", letterSpacing:"0.1em",
  color:"#444", fontWeight:600, borderBottom:"1px solid #1E1E1E",
};
