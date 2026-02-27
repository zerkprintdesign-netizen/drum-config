import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

// ─── THEME ───────────────────────────────────────────────────────────────────
const THEME = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Mono:wght@300;400;500&display=swap');

  :root {
    --background:       6 6% 4%;
    --foreground:       38 15% 80%;
    --card:             0 0% 6%;
    --card-foreground:  38 15% 80%;
    --popover:          0 0% 6%;
    --popover-foreground: 38 15% 80%;
    --primary:          38 75% 56%;
    --primary-foreground: 0 0% 5%;
    --secondary:        0 0% 10%;
    --secondary-foreground: 38 10% 65%;
    --muted:            0 0% 9%;
    --muted-foreground: 0 0% 40%;
    --accent:           0 0% 13%;
    --accent-foreground: 38 15% 80%;
    --destructive:      0 60% 50%;
    --border:           0 0% 13%;
    --input:            0 0% 13%;
    --ring:             38 75% 56%;
    --radius:           0.25rem;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: hsl(var(--background)); color: hsl(var(--foreground)); }

  .font-display { font-family: 'Playfair Display', serif; }
  .font-mono    { font-family: 'DM Mono', monospace; }

  /* shadcn overrides */
  [data-radix-collection-item] { outline: none; }

  .tabs-list-custom {
    background: transparent;
    border-bottom: 1px solid hsl(var(--border));
    border-radius: 0;
    padding: 0;
    gap: 0;
    height: auto;
    width: 100%;
  }
  .tabs-trigger-custom {
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.12em;
    padding: 14px 22px;
    border-radius: 0;
    background: transparent;
    color: hsl(var(--muted-foreground));
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
  }
  .tabs-trigger-custom[data-state=active] {
    background: transparent;
    color: hsl(var(--primary));
    border-bottom-color: hsl(var(--primary));
    box-shadow: none;
  }
  .tabs-trigger-custom:hover { color: hsl(var(--foreground)); }

  .filter-btn {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.1em;
    height: auto;
    padding: 5px 12px;
    border-radius: 2px;
    transition: all 0.15s;
  }
  .filter-btn-active {
    background: hsl(38 75% 10%) !important;
    color: hsl(var(--primary)) !important;
    border-color: hsl(38 75% 40%) !important;
  }

  /* accordion */
  .acc-trigger {
    font-family: 'Playfair Display', serif;
    font-size: 18px;
    font-weight: 600;
    color: hsl(var(--foreground));
    padding: 16px 20px;
    text-decoration: none;
    transition: color 0.15s;
  }
  .acc-trigger:hover { color: hsl(var(--primary)); text-decoration: none; }
  .acc-trigger[data-state=open] { color: hsl(var(--primary)); }
  .acc-content { padding: 0 20px 20px; }

  /* table */
  .hw-table th {
    font-family: 'DM Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.1em;
    color: hsl(var(--muted-foreground));
    padding: 10px 12px;
  }
  .hw-table td { padding: 10px 12px; }
  .hw-table tr:hover td { background: hsl(0 0% 8%); }

  /* swatch */
  .swatch {
    width: 26px; height: 26px; border-radius: 50%;
    border: 2px solid hsl(var(--border));
    cursor: pointer;
    transition: transform 0.15s, border-color 0.15s;
    flex-shrink: 0;
  }
  .swatch:hover { transform: scale(1.1); }
  .swatch.active {
    border-color: hsl(var(--primary));
    box-shadow: 0 0 0 2px hsl(38 75% 56% / 0.25);
    transform: scale(1.12);
  }

  /* spec row */
  .spec-row {
    display: flex; gap: 10px; padding: 5px 0;
    border-bottom: 1px solid hsl(var(--border));
    align-items: flex-start;
  }
  .spec-key {
    font-family: 'DM Mono', monospace;
    font-size: 10px; color: hsl(var(--muted-foreground));
    width: 88px; flex-shrink: 0; padding-top: 1px;
    letter-spacing: 0.06em;
  }
  .spec-val {
    font-size: 12px; color: hsl(38 10% 70%); line-height: 1.5;
  }

  /* tone block */
  .tone-block {
    background: hsl(38 75% 56% / 0.05);
    border-left: 2px solid hsl(38 75% 56% / 0.3);
    border-radius: 2px;
    padding: 10px 14px;
    font-size: 12px;
    color: hsl(var(--muted-foreground));
    line-height: 1.65;
  }

  /* tech card hover */
  .tech-card:hover { border-color: hsl(38 75% 56% / 0.4) !important; }

  /* sub pill */
  .sub-pill {
    display: inline-block;
    font-family: 'DM Mono', monospace;
    font-size: 10px; padding: 2px 8px;
    border-radius: 2px;
    border: 1px solid hsl(var(--border));
    color: hsl(var(--muted-foreground));
    background: hsl(var(--muted));
    white-space: nowrap;
  }

  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: hsl(var(--background)); }
  ::-webkit-scrollbar-thumb { background: hsl(var(--border)); border-radius: 2px; }
`;

// ─── DATA ────────────────────────────────────────────────────────────────────

const TIER_VARIANTS = {
  intermediate: "secondary",
  professional:  "secondary",
  flagship:      "default",
  specialist:    "secondary",
};
const TIER_COLORS = {
  intermediate: { bg:"#1A2818", fg:"#6ABF4A", border:"#2E4428" },
  professional:  { bg:"#1A2818", fg:"#6ABF4A", border:"#2E4428" },
  flagship:      { bg:"#2A1C10", fg:"#E8A232", border:"#4A3018" },
  specialist:    { bg:"#221828", fg:"#B87CE0", border:"#3A2848" },
  entry:         { bg:"#0E1C1C", fg:"#4ABFB0", border:"#1A3838" },
  mid:           { bg:"#121828", fg:"#6888CC", border:"#202A44" },
  ultra:         { bg:"#1C0A0A", fg:"#E04040", border:"#3A1414" },
};

function TierBadge({ tier }) {
  const c = TIER_COLORS[tier] || TIER_COLORS.entry;
  const label = { intermediate:"INTERMEDIATE", professional:"PROFESSIONAL", flagship:"CUSTOM FLAGSHIP", specialist:"SPECIALIST", entry:"ENTRY", mid:"MID", ultra:"ULTRA" }[tier] || tier.toUpperCase();
  return (
    <span className="font-mono" style={{
      fontSize:10, letterSpacing:"0.12em", fontWeight:700,
      padding:"3px 8px", borderRadius:2,
      background: c.bg, color: c.fg, border:`1px solid ${c.border}`,
    }}>{label}</span>
  );
}

const SHELL_SERIES = [
  {
    id:"design", name:"Design Series", tier:"intermediate",
    tagline:"Custom DNA. Wider audience.",
    madeIn:"Oxnard, California",
    shell:"8-ply Maple · HVLT", grainTech:"HVLT", wood:"100% N. American Hard Rock Maple",
    bearingEdge:"45° toms · 60° BD/SD", lugs:"Mini-Turret", hoops:"Triple-flange",
    mount:"STM Suspension", tuning:"True-Pitch® rods", snare:"MAG throw-off",
    hwColors:"Chrome only",
    tone:"Warm maple punch and healthy resonance. Full tonal spectrum for virtually every style.",
    finishes:[
      {id:"sg",  name:"Steel Grey Satin",  hex:"#6A6A72", type:"satin_lacquer"},
      {id:"ti",  name:"Titanium Satin",    hex:"#7A8088", type:"satin_lacquer"},
      {id:"bk",  name:"Black Satin",       hex:"#1C1C1C", type:"satin_lacquer"},
      {id:"wm",  name:"White Marine",      hex:"#E8E8E8", type:"finishply"},
      {id:"bd",  name:"Black Diamond",     hex:"#1A1A20", type:"finishply"},
      {id:"gs",  name:"Gold Sparkle",      hex:"#C8A832", type:"sparkle"},
      {id:"cs",  name:"Chrome Shadow",     hex:"#5A5A62", type:"finishply"},
    ],
    packs:[
      {config:"4pc", bd:"22×18", toms:"8×10 · 9×12", ft:"14×16", msrp:1799},
      {config:"5pc", bd:"22×18", toms:"8×10 · 9×12", ft:"14×16 · 16×16", msrp:1999},
    ],
    tags:["USA-made","Maple","HVLT","STM","True-Pitch","MAG"],
    notes:"Brings Custom Shop technology to a broader audience. UV-cured lacquer, Remo Suede outline logo heads, silver/white badge.",
  },
  {
    id:"performance", name:"Performance Series", tier:"professional",
    tagline:"Night after night.",
    madeIn:"Oxnard, California",
    shell:"8-ply Maple or Birch · HVX", grainTech:"HVX", wood:"N. American Maple or Heartwood Birch",
    bearingEdge:"45° toms · 60° BD/SD", lugs:"Quarter Turret", hoops:"Graduated hoops",
    mount:"STM Suspension", tuning:"True-Pitch® rods", snare:"MAG throw-off",
    hwColors:"Chrome only",
    tone:"HVX delivers low, punchy fundamentals with ample resonance. Maple is warm and projecting; Birch is tight and focused — ideal for the live stage.",
    finishes:[
      {id:"to",  name:"Tobacco Satin Oil",  hex:"#4A2E18", type:"satin_oil"},
      {id:"sn",  name:"Satin Natural",      hex:"#C49060", type:"satin_oil"},
      {id:"bi",  name:"Black Ice",          hex:"#1A1A22", type:"finishply"},
      {id:"ps",  name:"Pewter Sparkle",     hex:"#686878", type:"sparkle"},
      {id:"gs",  name:"Gold Sparkle",       hex:"#C8A832", type:"sparkle"},
      {id:"wm",  name:"White Marine",       hex:"#E8E8E8", type:"finishply"},
      {id:"bg",  name:"Broken Glass",       hex:"#9098A0", type:"finishply"},
    ],
    packs:[
      {config:"3pc", bd:"22×14", toms:"9×13", ft:"16×16", msrp:1999},
      {config:"4pc", bd:"22×18", toms:"8×10 · 9×12", ft:"16×16", msrp:2599},
      {config:"5pc", bd:"22×18", toms:"8×10 · 9×12", ft:"14×14 · 16×16", msrp:2999},
      {config:"6pc", bd:"22×18", toms:"8×8 · 8×10 · 9×12", ft:"14×14 · 16×16", msrp:3499},
    ],
    tags:["USA-made","Maple","Birch","HVX","STM","True-Pitch","MAG","Tony Royster Jr."],
    notes:"Available in Maple or Birch. Heads by Remo USA, DW-branded. The working pro's workhorse.",
  },
  {
    id:"collectors", name:"Collector's Series", tier:"flagship",
    tagline:"Begins with a dream.",
    madeIn:"California Custom Shop, Oxnard",
    shell:"Maple SSC 9-ply · Birch · Cherry · Hybrids", grainTech:"SSC", wood:"Maple · Birch · Cherry · Mahogany · Exotic veneers",
    bearingEdge:"45° toms · 60° BD/SD", lugs:"Full Turret Lug (iconic circular)", hoops:"True Hoop™ (graduated)",
    mount:"STM Suspension", tuning:"True-Pitch® rods", snare:"MAG throw-off + 3-position butt plate",
    hwColors:"Chrome · Black Nickel · Gold · Satin Black · Copper",
    tone:"The definitive DW sound — low fundamental, signature punch, warmth, and maximum resonance. Every drum hand-tuned by John Good's team before dispatch.",
    finishes:[
      {id:"bi",   name:"Black Ice",            hex:"#1A1A22", type:"finishply"},
      {id:"pg",   name:"Purple Glass",         hex:"#4A2060", type:"finishply"},
      {id:"bg",   name:"Broken Glass",         hex:"#9098A8", type:"finishply"},
      {id:"lgl",  name:"Lavender Glitz",       hex:"#9480B8", type:"sparkle"},
      {id:"gms",  name:"Gold Mist Sparkle",    hex:"#C8A832", type:"sparkle"},
      {id:"nlac", name:"Natural Gloss",        hex:"#C49060", type:"lacquer"},
      {id:"blac", name:"Black Gloss",          hex:"#181818", type:"lacquer"},
      {id:"rb",   name:"Satin Regal Blue",     hex:"#2A3A6C", type:"satin_lacquer"},
      {id:"tb",   name:"Tobacco Burst",        hex:"#4A2810", type:"burst"},
      {id:"toil", name:"Tobacco Satin Oil",    hex:"#3E2210", type:"satin_oil"},
      {id:"qm",   name:"Quilted Maple",        hex:"#B87840", type:"exotic"},
      {id:"pad",  name:"Padauk",               hex:"#A83020", type:"exotic"},
      {id:"ph",   name:"Purpleheart",          hex:"#6A2870", type:"exotic"},
    ],
    packs:[
      {config:"3pc Custom", bd:"22×18", toms:"9×12",             ft:"16×16",         msrp_from:3499, note:"Entry config"},
      {config:"4pc Custom", bd:"22×18", toms:"8×10 · 9×12",      ft:"16×16",         msrp_from:4499, note:"Most popular"},
      {config:"5pc Custom", bd:"22×18", toms:"8×10 · 9×12",      ft:"14×14 · 16×16", msrp_from:5499},
      {config:"4pc Custom", bd:"24×18", toms:"8×10 · 9×12",      ft:"16×16",         msrp_from:5999, note:"24\" kick"},
      {config:"7pc Custom", bd:"22×18", toms:"8×8 · 8×10 · 9×12",ft:"14×14 · 16×16", msrp_from:7499, note:"Full kit incl. snare"},
    ],
    subSeries:[
      {name:"Jazz Series",       shell:"Maple & Gum · 7-ply",    tone:"Warm bebop-to-fusion. Live and studio balanced."},
      {name:"Classics Series",   shell:"Poplar & Maple hybrid",   tone:"Vintage tonality, focused 7-ply construction."},
      {name:"Aluminum + Maple",  shell:"Aircraft Al + N.A. Maple",tone:"Metal attack with wood warmth. Big-band era tone."},
      {name:"Maple & Mahogany",  shell:"7-ply hybrid",            tone:"Classic DW punch + dark Mahogany undertone."},
      {name:"Pure Cherry",       shell:"Rotary-cut Cherry · 7-ply",tone:"Balanced mid-range. Jazz/fusion favourite."},
    ],
    tags:["Custom Shop","Maple","Birch","Cherry","Mahogany","SSC","True-Hoop","MAG","8–16wk lead time"],
    notes:"Fully custom-order. Every spec chosen by the buyer. Lead time 8–16 weeks. John Good personally oversees shell selection.",
    warranty:"2 years (shells & finishes)",
  },
  {
    id:"dwe", name:"DWe Acoustic/Electronic", tier:"specialist",
    tagline:"DW, Electrified.",
    madeIn:"Oxnard, California",
    shell:"9-ply Maple · VLT (333 config.)", grainTech:"VLT", wood:"100% N. American Hard Rock Maple",
    bearingEdge:"True bearing edge on each drum", lugs:"Graduated hoops", hoops:"Graduated hoops",
    mount:"STM Suspension", tuning:"Standard", snare:"digiMAG throw-off",
    hwColors:"Chrome",
    tone:"Boutique-quality maple acoustic that converts instantly to a full wireless electronic kit. Zero cables required.",
    finishes:[
      {id:"mb",  name:"Midnight Blue Metallic", hex:"#1A2848", type:"metallic"},
      {id:"sb",  name:"Satin Black",            hex:"#1C1C1C", type:"satin_lacquer"},
      {id:"nm",  name:"Natural Maple",          hex:"#C49060", type:"natural"},
    ],
    electronics:{
      system:"DrumLink™ wireless",
      zones:"Up to 10 zones/drum · 16 velocity layers",
      hub:"DrumLink USB hub → low-latency MIDI",
      software:"DW Soundworks (included)",
      extras:["Cross-stick pressure sensing","Pitch bend","Roland V-Cymbal compatible"],
    },
    packs:[
      {config:"4pc", bd:"20×14", toms:"9×12", ft:"12×14", snare:"5×14", msrp:3999, note:"Incl. DrumLink hub + DW Soundworks"},
      {config:"5pc", bd:"20×14", toms:"8×10 · 9×12", ft:"12×14", snare:"5×14", msrp:4999, note:"Incl. hub, software, audio interface"},
    ],
    tags:["USA-made","Maple","Wireless","DrumLink","Electronic","Acoustic","Roland-compatible"],
    notes:"World's first acoustic/electronic convertible kit with wireless technology.",
  },
];

const SNARES = [
  {
    series:"Collector's — Wood", strainer:"MAG throw-off", hoops:"3.0mm True Hoops",
    hwOptions:"Chrome · Black Nickel · Gold · Satin Black · Copper",
    models:[
      {id:"csm655",  name:'Maple SSC 6.5×14"',    material:"Maple SSC 11-ply",       hex:"#C49060", tone:"Rich, full, punchy. John Good's benchmark snare tone.",           msrp_from:699,  badge:"Studio Benchmark"},
      {id:"csm855",  name:'Maple SSC 8×14"',       material:"Maple SSC 11-ply",       hex:"#C49060", tone:"Deep power. Huge crack and projection.",                          msrp_from:749},
      {id:"csb655",  name:'Birch 6.5×14"',         material:"Heartwood Birch 7-ply",  hex:"#B8784A", tone:"Quick attack, tight decay. Session favourite.",                   msrp_from:699},
      {id:"csch655", name:'Cherry 6.5×14"',        material:"Cherry 7-ply",           hex:"#8C3818", tone:"Balanced mid-range warmth. Musical and expressive.",              msrp_from:749},
      {id:"csph",    name:'Purpleheart 8×14"',     material:"Purpleheart 7-ply",      hex:"#6A2870", tone:"Dense, strong fundamental. Named for its vivid purple heartwood.", msrp_from:999,  badge:"Exotic"},
      {id:"csmal",   name:'Maple/Aluminium 6.5×14"',material:"Maple + Aircraft Al",   hex:"#B0B0B8", tone:"Attack of metal + warmth of wood. Hybrid character.",             msrp_from:1295, badge:"Hybrid"},
      {id:"cscf",    name:'Carbon Fibre 6.5×14"',  material:"Carbon Fibre",           hex:"#202020", tone:"Dry, precise, extremely light. Black Nickel hardware standard.",    msrp_from:1499, badge:"Ultra Premium"},
    ],
  },
  {
    series:"Collector's — Metal", strainer:"MAG throw-off", hoops:"3.0mm triple-flanged",
    shellThickness:"1.0mm", hwOptions:"Chrome · Black Nickel · Gold · Satin Black · Copper",
    models:[
      {id:"csstl",  name:'Steel 6.5×14"',               material:"Stainless Steel 1mm",         hex:"#A8A8B0", tone:"Bright, cutting, explosive. Maximum projection.",              msrp:649},
      {id:"csbr655",name:'Brass 6.5×14"',               material:"Brass 1mm",                   hex:"#C0952A", tone:"Full-bodied warm crack. Darker and richer than steel.",         msrp:699},
      {id:"csbr800",name:'Brass 8×14"',                 material:"Brass 1mm",                   hex:"#C0952A", tone:"Deep brass power. Huge warm crack.",                            msrp:749},
      {id:"csbrsb", name:'Brass Satin Black 6.5×14"',   material:"Brass 1mm (Satin Black coat)", hex:"#2A2218", tone:"Black coated. Identical tone, stealth look.",                  msrp:749},
      {id:"csal13", name:'Aluminium 5.5×13"',           material:"Aluminium",                   hex:"#B8B8C0", tone:"Dry, focused, fast attack. Ideal side snare or piccolo.",       msrp:599,  badge:"Side Snare"},
      {id:"csti",   name:'Titanium 6.5×14"',            material:"Titanium",                    hex:"#9898A8", tone:"Extreme projection, very bright. Harder and lighter than steel.",msrp:1299, badge:"Ultra Premium"},
    ],
  },
  {
    series:"Performance Series — Wood", strainer:"MAG throw-off", hoops:"Graduated hoops",
    hwOptions:"Chrome only",
    models:[
      {id:"pfm655",  name:'Maple HVX 6.5×14"',   material:"Maple HVX 8-ply",  hex:"#C49060", tone:"Classic HVX punch. Warm, powerful, versatile.",             msrp:449},
      {id:"pfb655",  name:'Birch HVX 6.5×14"',   material:"Birch HVX 8-ply",  hex:"#B8784A", tone:"Quick, tight, focused. Studio favourite at this price.",    msrp:449},
      {id:"pfbg",    name:'Maple Broken Glass',   material:"Maple HVX 8-ply",  hex:"#9098A0", tone:"Limited edition FinishPly. Same HVX punch.",                msrp:499},
    ],
  },
  {
    series:"Design Series — Wood & Metal", strainer:"MAG throw-off", hoops:"Triple-flange",
    hwOptions:"Chrome only",
    models:[
      {id:"dsm600",  name:'Maple HVLT 6×14"',    material:"Maple HVLT 10-ply", hex:"#4A2810", tone:"Tobacco Burst. Warm, punchy. Great entry-level DW snare.",    msrp:399},
      {id:"dsm700",  name:'Maple HVLT 7×14"',    material:"Maple HVLT 10-ply", hex:"#7A8088", tone:"Titanium Satin LE. Deeper maple character.",                 msrp:499, badge:"Limited Ed."},
      {id:"dsbr655", name:'Brass 6.5×14"',       material:"Brass 1mm beaded",  hex:"#2A2218", tone:"Polished Black Nickel. Bead-reinforced. Impact-oriented.",   msrp:449},
    ],
  },
  {
    series:"MFG True-Cast (2024)", strainer:"MAG throw-off", hoops:"3.0mm triple-flanged",
    hwOptions:"Chrome · Black Nickel",
    description:"DW's first true-cast aluminium snare — shell cast as a single seamless piece. No seam, no weld. Introduced 2024.",
    models:[
      {id:"mfgtc", name:'True-Cast Al 4×14" Piccolo', material:"Cast Aluminium (seamless)", hex:"#C0C0C8", tone:"Extreme focus, tight crack. Piccolo precision in a DW body.", msrp:799, badge:"New 2024"},
    ],
  },
];

const PEDALS = [
  {id:"dw3000s",  label:"DWCP3000A",    series:"3000", tier:"entry",    type:"Single",    drive:"Single chain",          cam:"Fixed",                                      price:119},
  {id:"dw3002d",  label:"DWCP3002",     series:"3000", tier:"entry",    type:"Double",    drive:"Single chain",          cam:"Fixed",                                      price:229},
  {id:"dw5000as", label:"DWCP5000AD4",  series:"5000", tier:"mid",      type:"Single",    drive:"Double chain",          cam:"Accelerator — D-shape, quicker response",    price:299, features:["Delta II Ball Bearing Hinge","Floating Swivel Spring","Adj. footboard angle","Interchangeable beater"]},
  {id:"dw5000ts", label:"DWCP5000TD4",  series:"5000", tier:"mid",      type:"Single",    drive:"Double chain",          cam:"Turbo — rounded cam, smooth traditional feel",price:299, features:["Delta II Ball Bearing Hinge","Floating Swivel Spring","Adj. footboard angle","Interchangeable beater"]},
  {id:"dw5002ad", label:"DWCP5002AD4",  series:"5000", tier:"mid",      type:"Double",    drive:"Double chain",          cam:"Accelerator",                                price:529, features:["All 5000AD4 features","Single post casting","Nylon carry case"]},
  {id:"dw9000s",  label:"DWCP9000",     series:"9000", tier:"flagship", type:"Single",    drive:"Chain / Nylon strap",   cam:"EZ Adjust — infinite Accel ↔ Turbo",         price:399, features:["Free-Floating Rotor Drive","Floating Swivel Spring","EZ Adjust Cam","Tri-Pivot Toe Clamp™ (Pat.#8330032)","Non-Slip Rubber Base","Aircraft-Al Universal Assembly","Ball-bearing hinge","Chain + Strap convertible","Clip & Drum Key included"]},
  {id:"dw9002d",  label:"DWCP9002",     series:"9000", tier:"flagship", type:"Double",    drive:"Chain / Nylon strap",   cam:"EZ Adjust — infinite",                       price:599, features:["All 9000 features","Single Post Casting (Pat.#5396826)","Red U-Joint linkage","Nylon carry case"]},
  {id:"dw9002xf", label:"DWCP9002XF",   series:"9000", tier:"flagship", type:"Double XF", drive:"Chain / Nylon strap",   cam:"EZ Adjust — infinite",                       price:649, features:["All 9002 features","Extended footboard (+1\")","Preferred by heel-toe players"]},
  {id:"mfgdd",    label:"DW MFG Direct",series:"MFG",  tier:"ultra",    type:"Single",    drive:"Direct drive",          cam:"Billet Al machined, interchangeable",        price:799, features:["Billet aircraft-grade aluminium","Direct drive rotor","Interchangeable cam profiles","Micro-adjustable everything"]},
];

const HIHATS = [
  {id:"dw3500a",  label:"DWCP3500A", series:"3000", tier:"entry",    legs:3, drive:"Chain",               price:129, features:["Fixed steel baseplate","Memory locks","Tube joints"]},
  {id:"dw3502a",  label:"DWCP3502A", series:"3000", tier:"entry",    legs:2, drive:"Chain",               price:139, features:["2-leg for double-pedal clearance","Memory locks"]},
  {id:"dw5500td", label:"DWCP5500TD",series:"5000", tier:"mid",      legs:3, drive:"Chain (Turbo)",       price:249, features:["Heavy-duty tubing","Spring-release footboard","Memory locks"]},
  {id:"dw5500d",  label:"DWCP5500D", series:"5000", tier:"mid",      legs:2, drive:"Chain",               price:259, features:["2-leg for double-pedal","Spring-release footboard","Memory locks"]},
  {id:"dw6500ul", label:"DWCP6500UL",series:"6000", tier:"mid",      legs:2, drive:"Chain",               price:219, features:["Flush/flat base — retro design","Ultra-light (<6 lbs)","Memory locks"], note:"6000 Series retro/ultralight"},
  {id:"dw9500",   label:"DWCP9500TB",series:"9000", tier:"flagship", legs:3, drive:"Double Eccentric Cam",price:349, features:["Patented Double Eccentric Cam","Infinite spring tension","Unibody folding footboard","Lateral cymbal seat","Memory locks","Secondary tilter lock"]},
  {id:"dw9502",   label:"DWCP9502TB",series:"9000", tier:"flagship", legs:2, drive:"Double Eccentric Cam",price:359, features:["All 9500 features","2-leg for double-pedal / open-hand","Independent leg position"]},
];

const SNARE_STANDS = [
  {id:"dw3300", label:"DWCP3300A", series:"3000", tier:"entry",    tilter:"Glide Tilter",       height:'14–18"', price:89,  features:["Double-braced","Glide Tilter basket","3 rubber arms"]},
  {id:"dw5300", label:"DWCP5300A", series:"5000", tier:"mid",      tilter:"Toothless infinite", height:'14.5–21"',price:139, features:["Heavy-duty double-braced","Toothless tilter","Memory locks"]},
  {id:"dw9300", label:"DWCP9300AL",series:"9000", tier:"flagship", tilter:"Infinite adj.",      height:'16–24"', price:219, features:["Extra-wide range","Memory locks","Secondary tilter lock","Large reset handles","Aircraft aluminium"]},
];

const CYMBAL_STANDS = [
  {id:"dw3700", label:"DWCP3700A Straight", series:"3000", tier:"entry",    type:"Straight", price:89},
  {id:"dw3710", label:"DWCP3710A Boom",     series:"3000", tier:"entry",    type:"Boom",     price:99},
  {id:"dw5700", label:"DWCP5700A Straight", series:"5000", tier:"mid",      type:"Straight", price:149},
  {id:"dw5710", label:"DWCP5710A Boom",     series:"5000", tier:"mid",      type:"Boom",     price:169},
  {id:"dw5791", label:"DWCP5791 Tom/Cymbal",series:"5000", tier:"mid",      type:"Combo",    price:189, note:"STM-compatible tom/cymbal combo"},
  {id:"dw9700", label:"DWCP9700 Straight",  series:"9000", tier:"flagship", type:"Straight", price:229},
  {id:"dw9710", label:"DWCP9710 Boom",      series:"9000", tier:"flagship", type:"Boom",     price:249},
];

const TECH = [
  {id:"SSC",    icon:"⬡", name:"SSC",      full:"Specialized Shell Configuration",    usedOn:"Collector's (Maple)",   desc:"John Good's system: each drum size receives its optimal grain orientation (VLT, HVLT, VLX, X-Shell). Results in harmonic balance and tonal cohesion across the whole kit."},
  {id:"HVX",    icon:"✕", name:"HVX",      full:"Horizontal Vertical X-ply",          usedOn:"Performance Series",    desc:"H, V and diagonal (X) plies combined. Lowers the fundamental pitch maximally — the signature DW punch, warmth and resonance."},
  {id:"HVLT",   icon:"≡", name:"HVLT",     full:"Horizontal Vertical Low Timbre",     usedOn:"Design Series · some Collector's", desc:"Horizontal outer ply + all-vertical remaining plies. Classic maple tone and punch with healthy resonance."},
  {id:"VLT",    icon:"∥", name:"VLT",      full:"Vertical Low Timbre",                usedOn:"Collector's 10–13\" toms · DWe", desc:"All plies cut vertically. Reduces tension on the shell, provides low-end punch with maximum resonance and attack."},
  {id:"VLX",    icon:"⋉", name:"VLX",      full:"Vertical Low Timbre X-ply",          usedOn:"Collector's 16–18\" toms · 22\"+ BD", desc:"Vertical + diagonal (X) plies. Used on larger sizes for deeper, more open fundamentals."},
  {id:"STM",    icon:"◎", name:"STM",      full:"Suspension Tom Mount",               usedOn:"All DW kits",           desc:"Patent #5520083. No washers/grommets around the lug rod receiver — the shell vibrates completely freely. Eliminates choking and stabilises tuning."},
  {id:"TP",     icon:"⌇", name:"True-Pitch",full:"True-Pitch® Tension Rods",         usedOn:"All DW kits",           desc:"5mm thread = ~20% more threads/mm than standard (1/0.8mm vs 1/1.05mm). The most precise tuning of any production drum brand."},
  {id:"MAG",    icon:"⚙", name:"MAG",      full:"Magnetic Assisted Gear Throw-Off",   usedOn:"All DW snare drums",    desc:"Magnetic force assists the throw-off mechanism — smooth, positive engage/disengage with zero clunking. The most reliable snare strainer in production drums."},
  {id:"EZCam",  icon:"◑", name:"EZ Cam",   full:"EZ Adjust Cam",                      usedOn:"9000 Series pedals",    desc:"Morph between Accelerator (D-shape, quick) and Turbo (round, smooth) cam profiles — or anything in between — with a tool-free adjustment."},
  {id:"FRD",    icon:"⊙", name:"FRD",      full:"Free-Floating Rotor Drive",          usedOn:"9000 Series pedals",    desc:"The shaft turns independently of the rotor. Energy transfers straight from the footboard to the beater with minimum friction. Ball bearings throughout."},
  {id:"DEC",    icon:"◉", name:"DEC",      full:"Double Eccentric Cam (hi-hat)",      usedOn:"9000 Series hi-hat stands", desc:"Patented cam design that amplifies cymbal movement relative to footboard travel — dramatically increases sensitivity and response."},
  {id:"3PT",    icon:"△", name:"3-Pivot",  full:"Tri-Pivot Toe Clamp",                usedOn:"9000 Series pedals",    desc:"Patent #8330032. Three self-aligning rubber pads grip any counter hoop diameter. Rock-solid, no-slip connection between pedal and bass drum."},
];

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function Swatch({ f, active, onClick }) {
  const isRich = ["sparkle","exotic","burst"].includes(f.type);
  return (
    <button
      title={f.name}
      onClick={onClick}
      className={`swatch${active?" active":""}`}
      style={{
        background: isRich
          ? `radial-gradient(circle at 35% 35%, ${f.hex}FF, ${f.hex}66)`
          : f.hex,
      }}
    />
  );
}

function SpecRow({ k, v }) {
  if (!v) return null;
  return (
    <div className="spec-row">
      <div className="spec-key font-mono">{k}</div>
      <div className="spec-val">{v}</div>
    </div>
  );
}

function HwTierDot({ tier }) {
  const c = TIER_COLORS[tier] || TIER_COLORS.entry;
  return <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:c.fg,marginRight:6}}/>;
}

function PricePill({ msrp, msrp_from }) {
  return (
    <span className="font-mono" style={{fontSize:14, color:"hsl(var(--primary))", fontWeight:500}}>
      {msrp_from ? `from $${msrp_from.toLocaleString()}` : `$${msrp?.toLocaleString()}`}
    </span>
  );
}

// ─── SHELL CARD ──────────────────────────────────────────────────────────────

function ShellAccordionItem({ s }) {
  const [finish, setFinish] = useState(s.finishes[0]);

  return (
    <AccordionItem value={s.id} style={{background:"hsl(var(--card))", border:"1px solid hsl(var(--border))", borderRadius:4, marginBottom:6, overflow:"hidden"}}>
      <AccordionTrigger className="acc-trigger" style={{textDecoration:"none"}}>
        <div style={{display:"flex", alignItems:"center", gap:14, flex:1, minWidth:0}}>
          <div style={{
            width:38, height:38, borderRadius:3, flexShrink:0,
            background: ["sparkle","exotic","burst"].includes(finish.type)
              ? `radial-gradient(circle at 35% 35%, ${finish.hex}FF, ${finish.hex}66)`
              : finish.hex,
            border:"1px solid hsl(var(--border))",
          }}/>
          <div style={{flex:1, minWidth:0, textAlign:"left"}}>
            <div style={{display:"flex", alignItems:"center", gap:10, flexWrap:"wrap"}}>
              <span className="font-display" style={{fontSize:18, color:"hsl(var(--foreground))", fontWeight:600}}>{s.name}</span>
              <TierBadge tier={s.tier}/>
            </div>
            <div className="font-mono" style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:3}}>
              {s.shell} · {s.madeIn}
            </div>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="acc-content">
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginTop:4}}>

          {/* Left — spec sheet */}
          <div>
            <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em", marginBottom:10}}>SHELL SPEC</div>
            <SpecRow k="Wood"        v={s.wood}/>
            <SpecRow k="Tech"        v={s.grainTech}/>
            <SpecRow k="Edges"       v={s.bearingEdge}/>
            <SpecRow k="Lugs"        v={s.lugs}/>
            <SpecRow k="Hoops"       v={s.hoops}/>
            <SpecRow k="Tom Mount"   v={s.mount}/>
            <SpecRow k="Tuning"      v={s.tuning}/>
            <SpecRow k="Snare Mech"  v={s.snare}/>
            <SpecRow k="Origin"      v={s.madeIn}/>
            <SpecRow k="HW Colours"  v={s.hwColors}/>
            {s.warranty && <SpecRow k="Warranty" v={s.warranty}/>}

            {/* Tone */}
            <div style={{marginTop:14}}>
              <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em", marginBottom:8}}>TONE PROFILE</div>
              <div className="tone-block">{s.tone}</div>
            </div>

            {/* Tags */}
            <div style={{display:"flex", flexWrap:"wrap", gap:6, marginTop:14}}>
              {s.tags.map(t=><span key={t} className="sub-pill">{t}</span>)}
            </div>
            {s.notes && <div style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:10, lineHeight:1.65, fontStyle:"italic"}}>{s.notes}</div>}
          </div>

          {/* Right — finishes, packs, sub-series */}
          <div>
            <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em", marginBottom:8}}>
              FINISH — <span style={{color:"hsl(var(--foreground))"}}>{finish.name}</span>
              <span style={{color:"hsl(var(--muted-foreground))", marginLeft:8}}>{finish.type.replace("_"," ")} · {finish.hex}</span>
            </div>
            <div style={{display:"flex", flexWrap:"wrap", gap:8, marginBottom:20}}>
              {s.finishes.map(f=><Swatch key={f.id} f={f} active={finish.id===f.id} onClick={()=>setFinish(f)}/>)}
            </div>

            <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em", marginBottom:8}}>SHELL PACKS</div>
            {s.packs.map((p,i)=>(
              <div key={i} style={{display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"8px 0", borderBottom:"1px solid hsl(var(--border))"}}>
                <div>
                  <div className="font-mono" style={{fontSize:12, color:"hsl(var(--foreground))", fontWeight:500}}>{p.config}</div>
                  <div style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:2}}>
                    {p.bd&&`BD ${p.bd}`}{p.toms&&` · T ${p.toms}`}{p.ft&&` · FT ${p.ft}`}{p.snare&&` · SD ${p.snare}`}
                  </div>
                  {p.note&&<div style={{fontSize:10, color:"hsl(38 75% 56% / 0.7)", marginTop:2}}>{p.note}</div>}
                </div>
                <PricePill msrp={p.msrp} msrp_from={p.msrp_from}/>
              </div>
            ))}

            {/* Sub-series */}
            {s.subSeries && (
              <>
                <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em", marginTop:18, marginBottom:8}}>SUB-SERIES</div>
                {s.subSeries.map(ss=>(
                  <div key={ss.name} style={{padding:"6px 0", borderBottom:"1px solid hsl(var(--border))"}}>
                    <div style={{fontSize:12, color:"hsl(var(--foreground))"}}>{ss.name}</div>
                    <div className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))", marginTop:2}}>{ss.shell}</div>
                    <div style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:2, fontStyle:"italic"}}>{ss.tone}</div>
                  </div>
                ))}
              </>
            )}

            {/* Electronics */}
            {s.electronics && (
              <>
                <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em", marginTop:18, marginBottom:8}}>ELECTRONICS — DrumLink™</div>
                {Object.entries(s.electronics).filter(([k])=>k!=="extras").map(([k,v])=>(
                  <div key={k} style={{display:"flex", gap:8, padding:"4px 0", borderBottom:"1px solid hsl(var(--border))"}}>
                    <div className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))", width:64, flexShrink:0, textTransform:"capitalize"}}>{k}</div>
                    <div style={{fontSize:11, color:"hsl(var(--foreground))"}}>{v}</div>
                  </div>
                ))}
                {s.electronics.extras.map(e=><div key={e} style={{fontSize:11, color:"hsl(var(--muted-foreground))", padding:"2px 0"}}>· {e}</div>)}
              </>
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

// ─── HARDWARE TABLE ──────────────────────────────────────────────────────────

function HwExpandRow({ item, cols }) {
  const [open, setOpen] = useState(false);
  const c = TIER_COLORS[item.tier] || TIER_COLORS.entry;
  return (
    <>
      <TableRow onClick={()=>setOpen(!open)} style={{cursor:"pointer"}}>
        <TableCell className="font-mono" style={{fontSize:12, color:"hsl(var(--foreground))", fontWeight:500}}>
          <HwTierDot tier={item.tier}/>{item.label}
        </TableCell>
        <TableCell>
          <span style={{fontSize:10, padding:"2px 8px", borderRadius:2, background:c.bg, color:c.fg, border:`1px solid ${c.border}`, fontFamily:"DM Mono,monospace", letterSpacing:"0.1em"}}>
            {item.tier.toUpperCase()}
          </span>
        </TableCell>
        {cols.map(col=>(
          <TableCell key={col} style={{fontSize:12, color:"hsl(var(--muted-foreground))"}}>
            {item[col] ?? "—"}
          </TableCell>
        ))}
        <TableCell style={{textAlign:"right"}}>
          <span className="font-mono" style={{fontSize:14, color:"hsl(var(--primary))"}}>${item.price}</span>
        </TableCell>
        <TableCell style={{color:"hsl(var(--muted-foreground))", fontSize:12}}>
          {item.features ? (open?"▾":"▸") : ""}
        </TableCell>
      </TableRow>
      {open && item.features && (
        <TableRow style={{background:"hsl(var(--muted))"}}>
          <TableCell colSpan={6+cols.length} style={{paddingTop:8, paddingBottom:12}}>
            <div style={{display:"flex", flexWrap:"wrap", gap:6}}>
              {item.features.map(f=>(
                <span key={f} style={{fontSize:11, color:"hsl(var(--muted-foreground))", padding:"3px 9px", background:"hsl(var(--card))", borderRadius:2, border:"1px solid hsl(var(--border))"}}>
                  {f}
                </span>
              ))}
            </div>
            {item.cam && <div className="font-mono" style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:8}}>Cam: {item.cam}</div>}
            {item.note && <div style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:4, fontStyle:"italic"}}>{item.note}</div>}
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function DWBrowser() {
  const [tierFilter, setTierFilter] = useState("all");
  const [hwTab, setHwTab] = useState("pedals");
  const [openTech, setOpenTech] = useState(null);

  const tiers = ["all","intermediate","professional","flagship","specialist"];
  const filteredSeries = tierFilter === "all" ? SHELL_SERIES : SHELL_SERIES.filter(s=>s.tier===tierFilter);

  return (
    <div style={{background:"hsl(var(--background))", minHeight:"100vh", color:"hsl(var(--foreground))"}}>
      <style>{THEME}</style>

      {/* ── HEADER ── */}
      <div style={{background:"hsl(0 0% 3%)", borderBottom:"1px solid hsl(var(--border))", padding:"24px 32px"}}>
        <div style={{maxWidth:1100, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:16}}>
          <div>
            <div className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))", letterSpacing:"0.2em", marginBottom:6}}>
              DRUM WORKSHOP · EST. 1972 · OXNARD, CALIFORNIA, USA
            </div>
            <h1 className="font-display" style={{fontSize:36, fontWeight:700, color:"hsl(var(--foreground))", letterSpacing:"0.02em", lineHeight:1.1}}>
              DW Drums
            </h1>
            <div className="font-mono" style={{fontSize:11, color:"hsl(var(--primary))", letterSpacing:"0.15em", marginTop:5}}>PRODUCT DATABASE — 2024/25</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11, color:"hsl(var(--muted-foreground))"}}>The Wood Whisperer</div>
            <div className="font-display" style={{fontSize:15, color:"hsl(var(--foreground))", fontStyle:"italic", marginTop:2}}>John Good</div>
            <div className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))", marginTop:2}}>Director of Shell Manufacturing</div>
          </div>
        </div>
      </div>

      {/* ── MAIN TABS ── */}
      <div style={{maxWidth:1100, margin:"0 auto", padding:"0 24px"}}>
        <Tabs defaultValue="shells">
          <TabsList className="tabs-list-custom">
            {[["shells","SHELL SERIES"],["snares","SNARE DRUMS"],["hardware","HARDWARE"],["tech","TECHNOLOGY"]].map(([v,l])=>(
              <TabsTrigger key={v} value={v} className="tabs-trigger-custom">{l}</TabsTrigger>
            ))}
          </TabsList>

          {/* ── SHELLS ── */}
          <TabsContent value="shells" style={{paddingTop:24}}>
            {/* Tier filter */}
            <div style={{display:"flex", gap:6, marginBottom:20, flexWrap:"wrap"}}>
              {tiers.map(t=>(
                <Button
                  key={t}
                  variant="outline"
                  size="sm"
                  onClick={()=>setTierFilter(t)}
                  className={`filter-btn${tierFilter===t?" filter-btn-active":""}`}
                >
                  {t.toUpperCase()}
                  <span style={{marginLeft:7, color:"hsl(var(--muted-foreground))"}}>
                    {t==="all"?SHELL_SERIES.length:SHELL_SERIES.filter(s=>s.tier===t).length}
                  </span>
                </Button>
              ))}
            </div>

            <Accordion type="single" collapsible>
              {filteredSeries.map(s=><ShellAccordionItem key={s.id} s={s}/>)}
            </Accordion>
          </TabsContent>

          {/* ── SNARES ── */}
          <TabsContent value="snares" style={{paddingTop:24}}>
            <p style={{fontSize:12, color:"hsl(var(--muted-foreground))", marginBottom:20, lineHeight:1.75}}>
              DW snares span Design, Performance, and Collector's Series — every material, tone character, and budget.
              All feature the <span style={{color:"hsl(var(--primary))"}}>MAG throw-off</span> and <span style={{color:"hsl(var(--primary))"}}>True-Pitch® rods</span>.
            </p>

            <Accordion type="single" collapsible>
              {SNARES.map(group=>(
                <AccordionItem key={group.series} value={group.series} style={{background:"hsl(var(--card))", border:"1px solid hsl(var(--border))", borderRadius:4, marginBottom:6, overflow:"hidden"}}>
                  <AccordionTrigger className="acc-trigger">
                    <div style={{flex:1, textAlign:"left"}}>
                      <div className="font-display" style={{fontSize:18}}>{group.series}</div>
                      {group.description && <div className="font-mono" style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:2, fontWeight:400}}>{group.description}</div>}
                    </div>
                    <span className="font-mono" style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginRight:16}}>{group.models.length} models</span>
                  </AccordionTrigger>
                  <AccordionContent className="acc-content">
                    {/* Group meta */}
                    <div style={{display:"flex", gap:20, marginBottom:14, flexWrap:"wrap"}}>
                      {[["Strainer",group.strainer],["Hoops",group.hoops],["Shell",group.shellThickness],["HW Options",group.hwOptions]].map(([k,v])=>v&&(
                        <div key={k} className="font-mono" style={{fontSize:11, color:"hsl(var(--muted-foreground))"}}>
                          <span style={{color:"hsl(var(--muted-foreground)/0.6)"}}>{k}: </span>{v}
                        </div>
                      ))}
                    </div>

                    {group.models.map((m,i)=>(
                      <div key={m.id}>
                        {i>0 && <Separator style={{marginBottom:10, background:"hsl(var(--border))"}}/>}
                        <div style={{display:"flex", gap:14, alignItems:"flex-start", paddingBottom:10}}>
                          <div style={{width:34, height:34, borderRadius:"50%", background:m.hex, border:"1px solid hsl(var(--border))", flexShrink:0, marginTop:2}}/>
                          <div style={{flex:1}}>
                            <div style={{display:"flex", alignItems:"center", gap:8, flexWrap:"wrap"}}>
                              <span className="font-mono" style={{fontSize:13, color:"hsl(var(--foreground))", fontWeight:500}}>{m.name}</span>
                              {m.badge && (
                                <Badge variant="outline" style={{fontSize:9, letterSpacing:"0.1em", borderColor:"hsl(var(--primary))", color:"hsl(var(--primary))"}}>
                                  {m.badge}
                                </Badge>
                              )}
                            </div>
                            <div className="font-mono" style={{fontSize:11, color:"hsl(var(--muted-foreground))", marginTop:2}}>{m.material}</div>
                            <div style={{fontSize:12, color:"hsl(38 10% 55%)", marginTop:4, fontStyle:"italic"}}>{m.tone}</div>
                          </div>
                          <div style={{flexShrink:0, textAlign:"right"}}>
                            <PricePill msrp={m.msrp} msrp_from={m.msrp_from}/>
                          </div>
                        </div>
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </TabsContent>

          {/* ── HARDWARE ── */}
          <TabsContent value="hardware" style={{paddingTop:24}}>
            {/* Sub-tabs */}
            <div style={{display:"flex", gap:6, marginBottom:20, flexWrap:"wrap"}}>
              {[["pedals","PEDALS"],["hihats","HI-HAT STANDS"],["snareStands","SNARE STANDS"],["cymbalStands","CYMBAL STANDS"]].map(([k,l])=>(
                <Button key={k} variant="outline" size="sm" onClick={()=>setHwTab(k)} className={`filter-btn${hwTab===k?" filter-btn-active":""}`}>{l}</Button>
              ))}
            </div>

            {/* Tier legend */}
            <div style={{display:"flex", gap:16, marginBottom:16, flexWrap:"wrap"}}>
              {["entry","mid","flagship","ultra"].map(t=>{
                const c = TIER_COLORS[t];
                return <div key={t} style={{display:"flex", alignItems:"center", gap:5, fontSize:11, color:"hsl(var(--muted-foreground))"}}>
                  <div style={{width:8,height:8,borderRadius:"50%",background:c.fg}}/>
                  <span className="font-mono" style={{fontSize:10, letterSpacing:"0.08em"}}>{t.toUpperCase()}</span>
                </div>;
              })}
            </div>

            <Card style={{overflow:"hidden"}}>
              <Table className="hw-table">
                {hwTab === "pedals" && <>
                  <TableHeader><TableRow>
                    <TableHead>Model</TableHead><TableHead>Tier</TableHead>
                    <TableHead>Type</TableHead><TableHead>Drive</TableHead>
                    <TableHead style={{textAlign:"right"}}>MSRP</TableHead><TableHead/>
                  </TableRow></TableHeader>
                  <TableBody>{PEDALS.map(p=><HwExpandRow key={p.id} item={p} cols={["type","drive"]}/>)}</TableBody>
                </>}

                {hwTab === "hihats" && <>
                  <TableHeader><TableRow>
                    <TableHead>Model</TableHead><TableHead>Tier</TableHead>
                    <TableHead>Legs</TableHead><TableHead>Drive</TableHead>
                    <TableHead style={{textAlign:"right"}}>MSRP</TableHead><TableHead/>
                  </TableRow></TableHeader>
                  <TableBody>{HIHATS.map(h=><HwExpandRow key={h.id} item={h} cols={["legs","drive"]}/>)}</TableBody>
                </>}

                {hwTab === "snareStands" && <>
                  <TableHeader><TableRow>
                    <TableHead>Model</TableHead><TableHead>Tier</TableHead>
                    <TableHead>Tilter</TableHead><TableHead>Height</TableHead>
                    <TableHead style={{textAlign:"right"}}>MSRP</TableHead><TableHead/>
                  </TableRow></TableHeader>
                  <TableBody>{SNARE_STANDS.map(s=><HwExpandRow key={s.id} item={s} cols={["tilter","height"]}/>)}</TableBody>
                </>}

                {hwTab === "cymbalStands" && <>
                  <TableHeader><TableRow>
                    <TableHead>Model</TableHead><TableHead>Tier</TableHead>
                    <TableHead>Type</TableHead><TableHead/>
                    <TableHead style={{textAlign:"right"}}>MSRP</TableHead><TableHead/>
                  </TableRow></TableHeader>
                  <TableBody>{CYMBAL_STANDS.map(s=><HwExpandRow key={s.id} item={s} cols={["type","note"]}/>)}</TableBody>
                </>}
              </Table>
            </Card>

            {/* 5000 pack callout */}
            {hwTab === "pedals" && (
              <Card style={{marginTop:16, borderColor:"hsl(38 75% 56% / 0.2)"}}>
                <CardHeader style={{paddingBottom:8}}>
                  <div className="font-mono" style={{fontSize:10, color:"hsl(var(--primary))", letterSpacing:"0.12em"}}>HARDWARE PACK</div>
                  <CardTitle className="font-display" style={{fontSize:18}}>DW 5000PK5</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription style={{fontSize:12, lineHeight:1.75}}>
                    5000AD4 single pedal · 5500TD 2-leg hi-hat · 5300 snare stand · 5700 straight cymbal stand · 5791 combo tom/cymbal stand ×2
                  </CardDescription>
                  <div className="font-mono" style={{fontSize:18, color:"hsl(var(--primary))", marginTop:10}}>$899</div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ── TECH ── */}
          <TabsContent value="tech" style={{paddingTop:24}}>
            <p style={{fontSize:12, color:"hsl(var(--muted-foreground))", marginBottom:20, lineHeight:1.75}}>
              DW holds more drum-related patents than any other manufacturer. Click any card for full details.
            </p>
            <div style={{display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(290px, 1fr))", gap:8}}>
              {TECH.map(t=>(
                <Card
                  key={t.id}
                  className="tech-card"
                  onClick={()=>setOpenTech(openTech===t.id?null:t.id)}
                  style={{cursor:"pointer", transition:"border-color 0.2s"}}
                >
                  <CardHeader style={{paddingBottom:6}}>
                    <div style={{display:"flex", alignItems:"flex-start", gap:12}}>
                      <div style={{fontSize:22, lineHeight:1, marginTop:2}}>{t.icon}</div>
                      <div style={{flex:1}}>
                        <div style={{display:"flex", alignItems:"center", gap:8, flexWrap:"wrap"}}>
                          <span className="font-mono" style={{fontSize:14, color:"hsl(var(--primary))", fontWeight:600}}>{t.name}</span>
                          <span className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))"}}>{t.id}</span>
                        </div>
                        <CardDescription style={{fontSize:11, marginTop:2}}>{t.full}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  {openTech === t.id && (
                    <CardContent style={{paddingTop:0}}>
                      <Separator style={{marginBottom:10, background:"hsl(var(--border))"}}/>
                      <p style={{fontSize:12, color:"hsl(var(--foreground))", lineHeight:1.7}}>{t.desc}</p>
                      <div className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))", marginTop:8}}>
                        Used on: <span style={{color:"hsl(var(--foreground))"}}>{t.usedOn}</span>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* ── FOOTER ── */}
      <div style={{borderTop:"1px solid hsl(var(--border))", marginTop:40, padding:"16px 32px"}}>
        <p className="font-mono" style={{fontSize:10, color:"hsl(var(--muted-foreground))", textAlign:"center", letterSpacing:"0.1em"}}>
          DW DRUMS PRODUCT DATABASE · MSRP USD · CUSTOM SHOP PRICES VARY BY SPECIFICATION
        </p>
      </div>
    </div>
  );
}
