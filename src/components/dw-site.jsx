import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN SYSTEM
   All tokens → CSS custom properties → shadcn variable names
   All layout, spacing, typography → CSS classes (no inline styles)
───────────────────────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Mono:wght@300;400;500&display=swap');

/* ── Reset ────────────────────────────────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* ── Token layer ──────────────────────────────────────────────────────────── */
:root {
  /* shadcn semantic slots → remapped to DW editorial palette */
  --background:           20 10% 3%;
  --foreground:           38 14% 80%;
  --card:                 20 8%  5%;
  --card-foreground:      38 14% 80%;
  --popover:              20 8%  5%;
  --popover-foreground:   38 14% 80%;
  --primary:              38 78% 54%;   /* DW gold */
  --primary-foreground:   20 10% 4%;
  --secondary:            20 8%  10%;
  --secondary-foreground: 38 8%  65%;
  --muted:                20 6%  8%;
  --muted-foreground:     38 5%  40%;
  --accent:               20 8%  11%;
  --accent-foreground:    38 14% 80%;
  --destructive:          0  65% 48%;
  --destructive-foreground: 38 14% 92%;
  --border:               20 6%  13%;
  --input:                20 6%  13%;
  --ring:                 38 78% 54%;
  --radius:               0.2rem;

  /* DW-specific semantic tokens */
  --gold:             hsl(38 78% 54%);
  --gold-dim:         hsl(38 60% 40%);
  --gold-glow:        hsl(38 78% 54% / 0.15);
  --gold-trace:       hsl(38 78% 54% / 0.3);
  --surface:          hsl(var(--card));
  --stroke:           hsl(var(--border));
  --text-primary:     hsl(var(--foreground));
  --text-secondary:   hsl(var(--muted-foreground));
  --text-accent:      var(--gold);
  --bg:               hsl(var(--background));

  /* Tier colour tokens */
  --tier-intermediate-bg: hsl(115 28% 10%);
  --tier-intermediate-fg: hsl(115 52% 58%);
  --tier-intermediate-bd: hsl(115 28% 18%);

  --tier-professional-bg: hsl(215 32% 10%);
  --tier-professional-fg: hsl(215 70% 62%);
  --tier-professional-bd: hsl(215 32% 19%);

  --tier-flagship-bg:     hsl(38  38% 10%);
  --tier-flagship-fg:     var(--gold);
  --tier-flagship-bd:     hsl(38  38% 22%);

  --tier-specialist-bg:   hsl(280 30% 10%);
  --tier-specialist-fg:   hsl(280 60% 72%);
  --tier-specialist-bd:   hsl(280 30% 20%);

  --tier-entry-bg:        hsl(175 30% 8%);
  --tier-entry-fg:        hsl(175 52% 54%);
  --tier-entry-bd:        hsl(175 30% 17%);

  --tier-mid-bg:          hsl(215 30% 9%);
  --tier-mid-fg:          hsl(215 60% 60%);
  --tier-mid-bd:          hsl(215 30% 18%);

  --tier-ultra-bg:        hsl(0   40% 9%);
  --tier-ultra-fg:        hsl(0   70% 58%);
  --tier-ultra-bd:        hsl(0   40% 18%);
}

/* ── Base ─────────────────────────────────────────────────────────────────── */
.dw { font-family: 'DM Mono', monospace; background: var(--bg); color: var(--text-primary); min-height: 100vh; }

/* ── Typography scale ─────────────────────────────────────────────────────── */
.t-serif        { font-family: 'Cormorant Garamond', serif; }
.t-serif-italic { font-family: 'Cormorant Garamond', serif; font-style: italic; }
.t-mono         { font-family: 'DM Mono', monospace; }

.t-hero   { font-size: clamp(32px, 5vw, 52px); font-weight: 700; line-height: 1.05; letter-spacing: 0.01em; }
.t-title  { font-size: 20px; font-weight: 600; line-height: 1.2; }
.t-label  { font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; }
.t-body   { font-size: 13px; line-height: 1.75; }
.t-small  { font-size: 11px; line-height: 1.6; }
.t-micro  { font-size: 10px; line-height: 1.5; }

.c-primary   { color: var(--text-primary); }
.c-secondary { color: var(--text-secondary); }
.c-accent    { color: var(--text-accent); }
.c-dim       { color: hsl(var(--muted-foreground) / 0.6); }

/* ── shadcn component overrides ───────────────────────────────────────────── */

/* Tabs */
[role="tablist"] {
  background: transparent !important;
  border-radius: 0 !important;
  height: auto !important;
  padding: 0 !important;
  gap: 0 !important;
  border-bottom: 1px solid var(--stroke);
  width: 100%;
}
[role="tab"] {
  font-family: 'DM Mono', monospace !important;
  font-size: 10px !important;
  letter-spacing: 0.16em !important;
  padding: 14px 22px !important;
  border-radius: 0 !important;
  background: transparent !important;
  color: var(--text-secondary) !important;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color .15s, border-color .15s !important;
  box-shadow: none !important;
}
[role="tab"]:hover                { color: var(--text-primary) !important; }
[role="tab"][data-state="active"] {
  color: var(--text-accent) !important;
  border-bottom-color: var(--gold) !important;
  background: transparent !important;
  box-shadow: none !important;
}

/* Accordion */
[data-radix-collection-item] { outline: none !important; }

.acc-item {
  background: var(--surface);
  border: 1px solid var(--stroke) !important;
  border-radius: var(--radius) !important;
  overflow: hidden;
  margin-bottom: 6px;
  transition: border-color .2s;
}
.acc-item:hover                   { border-color: var(--gold-trace) !important; }
.acc-item[data-state="open"]      { border-color: hsl(38 78% 54% / 0.5) !important; }
.acc-trigger                      { text-decoration: none !important; }
.acc-trigger:hover                { color: var(--text-accent) !important; text-decoration: none !important; }
.acc-trigger[data-state="open"]   { color: var(--text-accent) !important; }
.acc-trigger svg                  { color: var(--text-secondary) !important; flex-shrink: 0; }
.acc-content                      { padding-bottom: 0 !important; }

/* Badge */
.badge-accent {
  font-family: 'DM Mono', monospace;
  font-size: 9px;
  letter-spacing: 0.12em;
  padding: 2px 8px;
  background: var(--gold-glow);
  color: var(--gold);
  border-color: var(--gold-trace);
}

/* Card */
.card-hw { overflow: hidden; }
.card-pack { border-color: var(--gold-trace) !important; }

/* ── Layout primitives ────────────────────────────────────────────────────── */
.container    { max-width: 1160px; margin: 0 auto; padding: 0 40px; }
.grid-2       { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.grid-tech    { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 8px; }
.flex-row     { display: flex; align-items: center; gap: 10px; }
.flex-wrap    { display: flex; flex-wrap: wrap; gap: 6px; }
.flex-between { display: flex; justify-content: space-between; align-items: flex-start; }

/* ── Header ───────────────────────────────────────────────────────────────── */
.site-header {
  background: linear-gradient(180deg, hsl(20 10% 2%) 0%, var(--bg) 100%);
  border-bottom: 1px solid var(--stroke);
  padding: 32px 0 24px;
}
.header-inner { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 20px; }
.header-byline { text-align: right; }
.tier-strip   { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 18px; }

/* ── Gold rule ────────────────────────────────────────────────────────────── */
.gold-rule {
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--gold-trace), transparent);
  margin: 4px 0 16px;
}

/* ── Section label ────────────────────────────────────────────────────────── */
.section-label {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.16em;
  color: var(--text-accent);
  display: block;
  margin-bottom: 4px;
}

/* ── Tier badge ───────────────────────────────────────────────────────────── */
.tier-badge {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.12em;
  padding: 3px 9px;
  border-radius: 2px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  border: 1px solid;
}
.tier-intermediate { background: var(--tier-intermediate-bg); color: var(--tier-intermediate-fg); border-color: var(--tier-intermediate-bd); }
.tier-professional { background: var(--tier-professional-bg); color: var(--tier-professional-fg); border-color: var(--tier-professional-bd); }
.tier-flagship     { background: var(--tier-flagship-bg);     color: var(--tier-flagship-fg);     border-color: var(--tier-flagship-bd); }
.tier-specialist   { background: var(--tier-specialist-bg);   color: var(--tier-specialist-fg);   border-color: var(--tier-specialist-bd); }
.tier-entry        { background: var(--tier-entry-bg);        color: var(--tier-entry-fg);        border-color: var(--tier-entry-bd); }
.tier-mid          { background: var(--tier-mid-bg);          color: var(--tier-mid-fg);          border-color: var(--tier-mid-bd); }
.tier-ultra        { background: var(--tier-ultra-bg);        color: var(--tier-ultra-fg);        border-color: var(--tier-ultra-bd); }

/* ── Finish swatch ────────────────────────────────────────────────────────── */
.swatch-wrap  { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.swatch {
  width: 26px; height: 26px;
  border-radius: 50%;
  border: 2px solid var(--stroke);
  cursor: pointer;
  transition: transform .15s, border-color .15s, box-shadow .15s;
  flex-shrink: 0;
  appearance: none;
  background: none;
  padding: 0;
}
.swatch:hover  { transform: scale(1.12); }
.swatch.active {
  border-color: var(--gold);
  box-shadow: 0 0 0 2px var(--gold-glow);
  transform: scale(1.14);
}

/* ── Spec grid ────────────────────────────────────────────────────────────── */
.spec-row {
  display: grid;
  grid-template-columns: 88px 1fr;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid var(--stroke);
  align-items: start;
}
.spec-key { font-size: 10px; letter-spacing: 0.07em; color: var(--text-secondary); padding-top: 1px; }
.spec-val { font-size: 12px; color: hsl(var(--foreground) / 0.72); line-height: 1.6; }

/* ── Tone callout ─────────────────────────────────────────────────────────── */
.tone-callout {
  background: var(--gold-glow);
  border-left: 2px solid var(--gold-trace);
  padding: 10px 14px;
  border-radius: 2px;
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.75;
}

/* ── Shell card head ──────────────────────────────────────────────────────── */
.shell-trigger-inner {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
  padding-right: 10px;
}
.shell-thumb {
  width: 40px; height: 40px;
  border-radius: 3px;
  border: 1px solid var(--stroke);
  flex-shrink: 0;
  transition: background .3s;
}
.shell-meta { flex: 1; min-width: 0; text-align: left; }
.shell-name-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

/* ── Pack row ─────────────────────────────────────────────────────────────── */
.pack-row { display: flex; justify-content: space-between; align-items: flex-start; padding: 9px 0; border-bottom: 1px solid var(--stroke); }
.pack-row:last-child { border-bottom: none; }
.pack-dims { font-size: 11px; color: var(--text-secondary); margin-top: 2px; }
.pack-note { font-size: 10px; color: hsl(38 78% 54% / 0.65); margin-top: 2px; }

/* ── Sub-series row ───────────────────────────────────────────────────────── */
.subseries-row { padding: 7px 0; border-bottom: 1px solid var(--stroke); }
.subseries-row:last-child { border-bottom: none; }

/* ── Price display ────────────────────────────────────────────────────────── */
.price    { font-family: 'DM Mono', monospace; font-size: 15px; font-weight: 500; color: var(--gold); white-space: nowrap; }
.price-sm { font-size: 13px; }

/* ── Tag pills ────────────────────────────────────────────────────────────── */
.tag-pill {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  padding: 2px 8px;
  background: hsl(var(--muted));
  border: 1px solid var(--stroke);
  border-radius: 2px;
  color: var(--text-secondary);
  letter-spacing: 0.06em;
  white-space: nowrap;
}

/* ── Feature chips (hw expand) ────────────────────────────────────────────── */
.feature-chip {
  font-size: 11px;
  padding: 3px 9px;
  background: var(--surface);
  border: 1px solid var(--stroke);
  border-radius: 2px;
  color: var(--text-secondary);
  line-height: 1.5;
}

/* ── Filter buttons ───────────────────────────────────────────────────────── */
.filter-bar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px; }
.filter-btn {
  font-family: 'DM Mono', monospace !important;
  font-size: 10px !important;
  letter-spacing: 0.12em !important;
  height: auto !important;
  padding: 5px 13px !important;
  border-radius: 2px !important;
  transition: all .15s !important;
}
.filter-btn.on {
  background: var(--gold-glow) !important;
  color: var(--gold) !important;
  border-color: var(--gold-trace) !important;
}
.filter-count { margin-left: 7px; color: var(--text-secondary); font-size: 10px; }

/* ── Hardware table ───────────────────────────────────────────────────────── */
.hw-table { width: 100%; }
.hw-table th {
  font-family: 'DM Mono', monospace;
  font-size: 10px; letter-spacing: 0.13em; text-transform: uppercase;
  color: var(--text-secondary);
  padding: 10px 14px;
  border-bottom: 1px solid var(--stroke);
  white-space: nowrap;
}
.hw-table td { padding: 10px 14px; vertical-align: middle; }
.hw-table tbody tr {
  border-bottom: 1px solid var(--stroke);
  cursor: pointer;
  transition: background .1s;
}
.hw-table tbody tr:hover td { background: hsl(var(--accent)); }
.hw-table tbody tr.hw-open td { background: hsl(var(--muted)); }
.hw-expand-row td { background: hsl(var(--muted)) !important; padding-top: 10px; padding-bottom: 14px; }

/* ── Tech cards ───────────────────────────────────────────────────────────── */
.tech-card { cursor: pointer; transition: border-color .2s !important; }
.tech-card:hover    { border-color: var(--gold-trace) !important; }
.tech-card.tc-open  { border-color: hsl(38 78% 54% / 0.55) !important; }
.tech-icon  { font-size: 22px; line-height: 1; flex-shrink: 0; margin-top: 3px; }
.tech-name  { font-size: 14px; font-weight: 500; color: var(--gold); }
.tech-id    { font-size: 9px; color: var(--text-secondary); letter-spacing: 0.12em; }
.tech-full  { font-size: 11px; margin-top: 3px; }
.tech-body  { font-size: 12px; color: hsl(var(--foreground) / 0.78); line-height: 1.78; margin-bottom: 10px; }
.tech-used  { font-size: 10px; color: var(--text-secondary); }
.tech-used span { color: var(--text-primary); }

/* ── Tier dot legend ──────────────────────────────────────────────────────── */
.tier-legend { display: flex; flex-wrap: wrap; gap: 14px; margin-bottom: 16px; }
.tier-legend-item { display: flex; align-items: center; gap: 6px; }
.tier-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

/* ── Snare swatch ─────────────────────────────────────────────────────────── */
.snare-swatch { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--stroke); flex-shrink: 0; margin-top: 3px; }

/* ── Model row ────────────────────────────────────────────────────────────── */
.model-row { display: flex; gap: 14px; align-items: flex-start; }
.model-info { flex: 1; }
.model-name-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

/* ── Note text ────────────────────────────────────────────────────────────── */
.notes-text { font-size: 11px; color: var(--text-secondary); margin-top: 12px; line-height: 1.7; font-style: italic; }

/* ── Snare group meta ─────────────────────────────────────────────────────── */
.snare-meta { display: flex; flex-wrap: wrap; gap: 20px; margin-bottom: 16px; }
.snare-meta-item { font-size: 11px; color: var(--text-secondary); }
.snare-meta-item span { color: hsl(var(--muted-foreground) / 0.55); }

/* ── Pack callout card ────────────────────────────────────────────────────── */
.pack-callout-price { font-family: 'DM Mono', monospace; font-size: 22px; font-weight: 500; color: var(--gold); margin-top: 12px; }

/* ── Footer ───────────────────────────────────────────────────────────────── */
.site-footer { border-top: 1px solid var(--stroke); padding: 16px 0; margin-top: 48px; }
.footer-text { font-size: 10px; color: var(--text-secondary); text-align: center; letter-spacing: 0.15em; }

/* ── Scrollbar ────────────────────────────────────────────────────────────── */
::-webkit-scrollbar            { width: 4px; height: 4px; }
::-webkit-scrollbar-track      { background: var(--bg); }
::-webkit-scrollbar-thumb      { background: var(--stroke); border-radius: 2px; }
::-webkit-scrollbar-thumb:hover{ background: var(--text-secondary); }

/* ── Animations ───────────────────────────────────────────────────────────── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
.fade-up { animation: fadeUp .28s ease both; }
`;

/* ─────────────────────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────────────────────── */
const SHELLS = [
  {
    id:"design", name:"Design Series", tier:"intermediate",
    madeIn:"Oxnard, California",
    shell:"8-ply Maple · HVLT", grainTech:"HVLT",
    wood:"100% North American Hard Rock Maple",
    bearingEdge:"45° toms · 60° BD/SD",
    lugs:"Mini-Turret Lug (low-mass)", hoops:"Triple-flange",
    mount:"STM Suspension Tom Mount", tuning:"True-Pitch® tension rods",
    snare:"MAG throw-off", hwColors:"Chrome only",
    warranty:"1 year — shells, finishes & hardware",
    tone:"Warm maple punch and healthy resonance across a full tonal spectrum. Comfortable in virtually every musical style, from jazz brushwork to hard rock.",
    finishes:[
      {id:"sg",hex:"#6A6A72",name:"Steel Grey Satin",    type:"satin_lacquer"},
      {id:"ti",hex:"#7A8088",name:"Titanium Satin",      type:"satin_lacquer"},
      {id:"bk",hex:"#1C1C1C",name:"Black Satin",         type:"satin_lacquer"},
      {id:"wm",hex:"#E8E8E4",name:"White Marine",        type:"finishply"},
      {id:"bd",hex:"#1A1A20",name:"Black Diamond",       type:"finishply"},
      {id:"gs",hex:"#C8A832",name:"Gold Sparkle",        type:"sparkle"},
      {id:"cs",hex:"#5A5A62",name:"Chrome Shadow",       type:"finishply"},
    ],
    packs:[
      {config:"4pc",bd:"22×18",toms:"8×10 · 9×12",ft:"14×16",msrp:1799},
      {config:"5pc",bd:"22×18",toms:"8×10 · 9×12",ft:"14×16 · 16×16",msrp:1999},
    ],
    tags:["USA-made","Maple","HVLT","STM","True-Pitch","MAG"],
    notes:"UV-cured lacquer finish. Remo Suede outline logo heads. Brings Custom Shop technology to a wider audience.",
  },
  {
    id:"performance", name:"Performance Series", tier:"professional",
    madeIn:"Oxnard, California",
    shell:"8-ply Maple or Birch · HVX", grainTech:"HVX",
    wood:"N. American Hard Rock Maple or Heartwood Birch",
    bearingEdge:"45° toms · 60° BD/SD",
    lugs:"Quarter Turret Lug", hoops:"Graduated hoops",
    mount:"STM Suspension Tom Mount", tuning:"True-Pitch® tension rods",
    snare:"MAG throw-off", hwColors:"Chrome only",
    warranty:"2 years (shells & finishes) · 1 year hardware",
    tone:"HVX delivers a low, punchy fundamental with ample resonance and projection. Maple is warm and open; Birch is tight, focused, and stage-ready.",
    finishes:[
      {id:"to",hex:"#4A2E18",name:"Tobacco Satin Oil",   type:"satin_oil"},
      {id:"sn",hex:"#C49060",name:"Satin Natural",       type:"satin_oil"},
      {id:"bi",hex:"#1A1A22",name:"Black Ice",           type:"finishply"},
      {id:"ps",hex:"#686878",name:"Pewter Sparkle",      type:"sparkle"},
      {id:"gs",hex:"#C8A832",name:"Gold Sparkle",        type:"sparkle"},
      {id:"wm",hex:"#E8E8E4",name:"White Marine",        type:"finishply"},
      {id:"bg",hex:"#9098A0",name:"Broken Glass",        type:"finishply"},
    ],
    packs:[
      {config:"3pc",bd:"22×14",toms:"9×13",ft:"16×16",msrp:1999},
      {config:"4pc",bd:"22×18",toms:"8×10 · 9×12",ft:"16×16",msrp:2599},
      {config:"5pc",bd:"22×18",toms:"8×10 · 9×12",ft:"14×14 · 16×16",msrp:2999},
      {config:"6pc",bd:"22×18",toms:"8×8 · 8×10 · 9×12",ft:"14×14 · 16×16",msrp:3499},
    ],
    tags:["USA-made","Maple","Birch","HVX","STM","True-Pitch","MAG","Remo heads"],
    notes:"Available in Maple or Birch. Heads by Remo USA, DW-branded. The working touring professional's workhorse.",
  },
  {
    id:"collectors", name:"Collector's Series", tier:"flagship",
    madeIn:"California Custom Shop, Oxnard",
    shell:"Maple SSC 9-ply · Birch · Cherry · Hybrids", grainTech:"SSC (VLT · HVLT · VLX · X-Shell, per size)",
    wood:"Maple · Birch · Cherry · Mahogany · Exotic veneers",
    bearingEdge:"45° toms · 60° BD/SD",
    lugs:"Full-size Turret Lug (iconic circular design)", hoops:"True Hoop™ (graduated)",
    mount:"STM Suspension Tom Mount", tuning:"True-Pitch® tension rods",
    snare:"MAG throw-off + 3-position butt plate", hwColors:"Chrome · Black Nickel · Gold · Satin Black · Copper",
    warranty:"2 years (shells & finishes) · 1 year hardware",
    tone:"The definitive DW sound — low fundamental, signature punch, warmth, maximum resonance. Every drum hand-tuned by John Good's team before dispatch from the Custom Shop.",
    finishes:[
      {id:"bi",  hex:"#1A1A22",name:"Black Ice",         type:"finishply"},
      {id:"pg",  hex:"#4A2060",name:"Purple Glass",      type:"finishply"},
      {id:"bg",  hex:"#9098A8",name:"Broken Glass",      type:"finishply"},
      {id:"lgl", hex:"#9480B8",name:"Lavender Glitz",    type:"sparkle"},
      {id:"gms", hex:"#C8A832",name:"Gold Mist Sparkle", type:"sparkle"},
      {id:"nl",  hex:"#C49060",name:"Natural Gloss",     type:"lacquer"},
      {id:"bl",  hex:"#181818",name:"Black Gloss",       type:"lacquer"},
      {id:"rb",  hex:"#2A3A6C",name:"Satin Regal Blue",  type:"satin_lacquer"},
      {id:"tb",  hex:"#4A2810",name:"Tobacco Burst",     type:"burst"},
      {id:"to",  hex:"#3E2210",name:"Tobacco Satin Oil", type:"satin_oil"},
      {id:"qm",  hex:"#B87840",name:"Quilted Maple",     type:"exotic"},
      {id:"pad", hex:"#A83020",name:"Padauk",            type:"exotic"},
      {id:"ph",  hex:"#6A2870",name:"Purpleheart",       type:"exotic"},
    ],
    packs:[
      {config:"3pc Custom",bd:"22×18",toms:"9×12",ft:"16×16",msrp_from:3499,note:"Entry config"},
      {config:"4pc Custom",bd:"22×18",toms:"8×10 · 9×12",ft:"16×16",msrp_from:4499,note:"Most popular"},
      {config:"5pc Custom",bd:"22×18",toms:"8×10 · 9×12",ft:"14×14 · 16×16",msrp_from:5499},
      {config:"4pc Custom 24\"",bd:"24×18",toms:"8×10 · 9×12",ft:"16×16",msrp_from:5999,note:"Big kick"},
      {config:"7pc Custom",bd:"22×18",toms:"8×8 · 8×10 · 9×12",ft:"14×14 · 16×16",msrp_from:7499,note:"Full kit incl. snare"},
    ],
    subSeries:[
      {name:"Jazz Series",      shell:"Maple & Gum · 7-ply",    tone:"Warm bebop-to-fusion. Balanced live and studio."},
      {name:"Classics Series",  shell:"Poplar & Maple hybrid",  tone:"Vintage tonality, focused 7-ply construction."},
      {name:"Aluminum + Maple", shell:"Aircraft Al + N.A. Maple",tone:"Metal attack with wood warmth. Big-band era tone."},
      {name:"Maple & Mahogany", shell:"7-ply hybrid",           tone:"Classic DW punch + dark Mahogany undertone."},
      {name:"Pure Cherry",      shell:"Rotary-cut Cherry · 7-ply",tone:"Balanced mid-range warmth. Jazz/fusion favourite."},
    ],
    tags:["Custom Shop","Maple","Birch","Cherry","Mahogany","SSC","True-Hoop™","MAG","8–16wk lead time"],
    notes:"Fully custom-order. Every spec chosen by the buyer — wood, grain orientation, sizes, finish, hardware colour. 8–16 week lead time.",
  },
  {
    id:"dwe", name:"DWe Acoustic/Electronic", tier:"specialist",
    madeIn:"Oxnard, California",
    shell:"9-ply Maple · VLT (333 configuration)", grainTech:"VLT",
    wood:"100% North American Hard Rock Maple",
    bearingEdge:"True bearing edge on every drum",
    lugs:"Graduated hoops", hoops:"Graduated hoops",
    mount:"STM Suspension Tom Mount", tuning:"Standard",
    snare:"digiMAG throw-off", hwColors:"Chrome",
    warranty:"2 years (shells & finishes) · 1 year hardware",
    tone:"Boutique-quality all-maple acoustic kit that converts instantly to a full wireless electronic kit — with no cables, no compromise on either side.",
    finishes:[
      {id:"mb",hex:"#1A2848",name:"Midnight Blue Metallic", type:"metallic"},
      {id:"sb",hex:"#1C1C1C",name:"Satin Black",            type:"satin_lacquer"},
      {id:"nm",hex:"#C49060",name:"Natural Maple",          type:"natural"},
    ],
    electronics:{
      system:"DrumLink™ wireless",
      zones:"Up to 10 zones/drum · 16 velocity layers",
      hub:"DrumLink USB hub → low-latency MIDI",
      software:"DW Soundworks (included)",
      extras:["Cross-stick pressure sensing","Pitch bend capability","Roland V-Cymbal compatible"],
    },
    packs:[
      {config:"4pc",bd:"20×14",toms:"9×12",ft:"12×14",snare:"5×14",msrp:3999,note:"Incl. DrumLink hub + DW Soundworks"},
      {config:"5pc",bd:"20×14",toms:"8×10 · 9×12",ft:"12×14",snare:"5×14",msrp:4999,note:"Incl. hub, software, audio interface"},
    ],
    tags:["USA-made","Maple","VLT","Wireless","DrumLink","Electronic","Acoustic","Roland-compatible"],
    notes:"World's first acoustic/electronic convertible kit with wireless technology. No cable runs required.",
  },
];

const SNARES = [
  {
    id:"cs-wood", series:"Collector's — Wood",
    strainer:"MAG throw-off", hoops:"3.0mm True Hoops",
    hwOptions:"Chrome · Black Nickel · Gold · Satin Black · Copper",
    models:[
      {id:"csm655", name:'Maple SSC 6.5×14"', material:"Maple SSC · 11-ply", hex:"#C49060", tone:"Rich, full, punchy. John Good's benchmark snare tone.",           msrp_from:699, badge:"Studio Benchmark"},
      {id:"csm855", name:'Maple SSC 8×14"',   material:"Maple SSC · 11-ply", hex:"#C49060", tone:"Deep power. Huge crack and projection.",                          msrp_from:749},
      {id:"csb655", name:'Birch 6.5×14"',     material:"Birch · 7-ply",      hex:"#B8784A", tone:"Quick attack, tight decay. Session favourite.",                   msrp_from:699},
      {id:"csc655", name:'Cherry 6.5×14"',    material:"Cherry · 7-ply",     hex:"#8C3818", tone:"Balanced mid-range warmth. Musical and expressive.",              msrp_from:749},
      {id:"csph",   name:'Purpleheart 8×14"', material:"Purpleheart · 7-ply",hex:"#6A2870", tone:"Dense fundamental. Named for its vivid heartwood hue.",           msrp_from:999, badge:"Exotic"},
      {id:"csma",   name:'Maple/Aluminium 6.5×14"', material:"Maple + Aircraft Al", hex:"#B0B0B8", tone:"Metal attack with wood warmth. Hybrid character.",          msrp_from:1295,badge:"Hybrid"},
      {id:"cscf",   name:'Carbon Fibre 6.5×14"',    material:"Carbon Fibre",         hex:"#202020", tone:"Dry, precise, extremely light. Black Nickel hardware standard.", msrp_from:1499,badge:"Ultra Premium"},
    ],
  },
  {
    id:"cs-metal", series:"Collector's — Metal",
    strainer:"MAG throw-off", hoops:"3.0mm triple-flanged", shellThickness:"1.0mm",
    hwOptions:"Chrome · Black Nickel · Gold · Satin Black · Copper",
    models:[
      {id:"csstl",  name:'Steel 6.5×14"',              material:"Stainless Steel · 1mm",        hex:"#A8A8B0", tone:"Bright, cutting, explosive. Maximum projection.",               msrp:649},
      {id:"csbr6",  name:'Brass 6.5×14"',              material:"Brass · 1mm",                  hex:"#C0952A", tone:"Full-bodied warm crack. Darker and richer than steel.",          msrp:699},
      {id:"csbr8",  name:'Brass 8×14"',                material:"Brass · 1mm",                  hex:"#C0952A", tone:"Deep brass power. Huge warm crack.",                             msrp:749},
      {id:"csbrsb", name:'Brass Satin Black 6.5×14"',  material:"Brass · 1mm (Satin Black coat)",hex:"#2A2218", tone:"Black coated. Identical tone, stealth look.",                   msrp:749},
      {id:"csal13", name:'Aluminium 5.5×13"',          material:"Aluminium",                    hex:"#B8B8C0", tone:"Dry, focused, fast attack. Ideal side snare or piccolo.",        msrp:599, badge:"Side Snare"},
      {id:"csti",   name:'Titanium 6.5×14"',           material:"Titanium",                     hex:"#9898A8", tone:"Extreme projection, very bright. Harder and lighter than steel.", msrp:1299,badge:"Ultra Premium"},
    ],
  },
  {
    id:"perf-wood", series:"Performance — Wood",
    strainer:"MAG throw-off", hoops:"Graduated hoops",
    hwOptions:"Chrome only",
    models:[
      {id:"pfm6",name:'Maple HVX 6.5×14"', material:"Maple HVX · 8-ply",hex:"#C49060",tone:"Classic HVX punch. Warm, powerful, versatile.",          msrp:449},
      {id:"pfb6",name:'Birch HVX 6.5×14"', material:"Birch HVX · 8-ply",hex:"#B8784A",tone:"Quick, tight, focused. Studio favourite at this price.", msrp:449},
      {id:"pfbg",name:'Maple Broken Glass', material:"Maple HVX · 8-ply",hex:"#9098A0",tone:"Limited edition FinishPly. Same HVX punch.",              msrp:499},
    ],
  },
  {
    id:"design-sd", series:"Design — Wood & Metal",
    strainer:"MAG throw-off", hoops:"Triple-flange",
    hwOptions:"Chrome only",
    models:[
      {id:"dsm6", name:'Maple HVLT 6×14"',  material:"Maple HVLT · 10-ply",hex:"#4A2810",tone:"Tobacco Burst. Warm, punchy. Great entry-level DW snare.", msrp:399},
      {id:"dsm7", name:'Maple HVLT 7×14"',  material:"Maple HVLT · 10-ply",hex:"#7A8088",tone:"Titanium Satin LE. Deeper maple character.",              msrp:499,badge:"Limited Ed."},
      {id:"dsbr6",name:'Brass 6.5×14"',     material:"Brass · 1mm beaded", hex:"#2A2218",tone:"Polished Black Nickel. Bead-reinforced. Impact-oriented.", msrp:449},
    ],
  },
  {
    id:"mfg-tc", series:"MFG True-Cast (2024)",
    strainer:"MAG throw-off", hoops:"3.0mm triple-flanged",
    hwOptions:"Chrome · Black Nickel",
    description:"DW's first true-cast aluminium snare — shell cast as a single seamless piece. No seam, no weld.",
    models:[
      {id:"mfgtc",name:'True-Cast Al 4×14" Piccolo',material:"Cast Aluminium (seamless)",hex:"#C0C0C8",tone:"Extreme focus, tight crack. Piccolo precision in a DW body.",msrp:799,badge:"New 2024"},
    ],
  },
];

const PEDALS = [
  {id:"p3s", label:"DWCP3000A",   series:"3000",tier:"entry",   type:"Single",   drive:"Single chain",       cam:"Fixed",                            price:119},
  {id:"p3d", label:"DWCP3002",    series:"3000",tier:"entry",   type:"Double",   drive:"Single chain",       cam:"Fixed",                            price:229},
  {id:"p5as",label:"DWCP5000AD4", series:"5000",tier:"mid",     type:"Single",   drive:"Double chain",       cam:"Accelerator (D-shape)",            price:299, features:["Delta II Ball Bearing Hinge","Floating Swivel Spring","Adj. footboard angle","Interchangeable beater"]},
  {id:"p5ts",label:"DWCP5000TD4", series:"5000",tier:"mid",     type:"Single",   drive:"Double chain",       cam:"Turbo (rounded)",                  price:299, features:["Delta II Ball Bearing Hinge","Floating Swivel Spring","Adj. footboard angle","Interchangeable beater"]},
  {id:"p5ad",label:"DWCP5002AD4", series:"5000",tier:"mid",     type:"Double",   drive:"Double chain",       cam:"Accelerator",                      price:529, features:["All 5000AD4 features","Single post casting","Nylon carry case"]},
  {id:"p9s", label:"DWCP9000",    series:"9000",tier:"flagship",type:"Single",   drive:"Chain / Nylon strap",cam:"EZ Adjust (Accel ↔ Turbo infinite)",price:399, features:["Free-Floating Rotor Drive","EZ Adjust Cam","Tri-Pivot Toe Clamp™ (Pat.#8330032)","Non-Slip Rubber Base","Aircraft-Al Universal Assembly","Ball-bearing hinge","Convertible chain/strap","Clip & Drum Key"]},
  {id:"p9d", label:"DWCP9002",    series:"9000",tier:"flagship",type:"Double",   drive:"Chain / Nylon strap",cam:"EZ Adjust infinite",               price:599, features:["All 9000 features","Single Post Casting (Pat.#5396826)","Red U-Joint linkage","Nylon carry case"]},
  {id:"p9xf",label:"DWCP9002XF",  series:"9000",tier:"flagship",type:"Double XF",drive:"Chain / Nylon strap",cam:"EZ Adjust infinite",               price:649, features:["All 9002 features","Extended footboard +1\"","Preferred by heel-toe players"]},
  {id:"pmfg",label:"MFG Direct",  series:"MFG", tier:"ultra",   type:"Single",   drive:"Direct drive",       cam:"Billet Al, interchangeable",       price:799, features:["Billet aircraft-grade aluminium","Direct drive rotor","Interchangeable cam profiles","Micro-adjustable everything"]},
];

const HIHATS = [
  {id:"h3a",label:"DWCP3500A", series:"3000",tier:"entry",   legs:3,drive:"Chain",               price:129, features:["Fixed steel baseplate","Memory locks","Tube joints"]},
  {id:"h3b",label:"DWCP3502A", series:"3000",tier:"entry",   legs:2,drive:"Chain",               price:139, features:["2-leg double-pedal clearance","Memory locks"]},
  {id:"h5a",label:"DWCP5500TD",series:"5000",tier:"mid",     legs:3,drive:"Chain (Turbo)",       price:249, features:["Heavy-duty tubing","Spring-release footboard","Memory locks"]},
  {id:"h5b",label:"DWCP5500D", series:"5000",tier:"mid",     legs:2,drive:"Chain",               price:259, features:["2-leg for double-pedal","Spring-release footboard","Memory locks"]},
  {id:"h6",  label:"DWCP6500UL",series:"6000",tier:"mid",    legs:2,drive:"Chain",               price:219, features:["Flush/flat base — retro design","Ultra-light < 6 lbs","Memory locks"], note:"Retro/ultralight line"},
  {id:"h9a",label:"DWCP9500TB",series:"9000",tier:"flagship",legs:3,drive:"Double Eccentric Cam",price:349, features:["Patented Double Eccentric Cam","Infinite spring tension","Unibody folding footboard","Lateral cymbal seat","Memory locks","Secondary tilter lock"]},
  {id:"h9b",label:"DWCP9502TB",series:"9000",tier:"flagship",legs:2,drive:"Double Eccentric Cam",price:359, features:["All 9500 features","2-leg for open-hand setups","Independent leg positioning"]},
];

const SNARE_STANDS = [
  {id:"ss3",label:"DWCP3300A", series:"3000",tier:"entry",   tilter:"Glide Tilter",      height:'14–18"', price:89,  features:["Double-braced","Glide Tilter basket","3 rubber arms"]},
  {id:"ss5",label:"DWCP5300A", series:"5000",tier:"mid",     tilter:"Toothless infinite",height:'14.5–21"',price:139, features:["Heavy-duty double-braced","Toothless tilter","Memory locks"]},
  {id:"ss9",label:"DWCP9300AL",series:"9000",tier:"flagship",tilter:"Infinite adj.",     height:'16–24"', price:219, features:["Extra-wide range","Memory locks","Secondary tilter lock","Large reset handles","Aircraft aluminium"]},
];

const CYMBAL_STANDS = [
  {id:"c3s", label:"DWCP3700A Straight",  series:"3000",tier:"entry",   type:"Straight",price:89},
  {id:"c3b", label:"DWCP3710A Boom",      series:"3000",tier:"entry",   type:"Boom",    price:99},
  {id:"c5s", label:"DWCP5700A Straight",  series:"5000",tier:"mid",     type:"Straight",price:149},
  {id:"c5b", label:"DWCP5710A Boom",      series:"5000",tier:"mid",     type:"Boom",    price:169},
  {id:"c5tc",label:"DWCP5791 Tom/Cymbal", series:"5000",tier:"mid",     type:"Combo",   price:189, note:"STM-compatible combo"},
  {id:"c9s", label:"DWCP9700 Straight",   series:"9000",tier:"flagship",type:"Straight",price:229},
  {id:"c9b", label:"DWCP9710 Boom",       series:"9000",tier:"flagship",type:"Boom",    price:249},
];

const HW_DATA = {pedals:PEDALS, hihats:HIHATS, snareStands:SNARE_STANDS, cymbalStands:CYMBAL_STANDS};
const HW_COLS = {
  pedals:       [["type","Type"],["drive","Drive"]],
  hihats:       [["legs","Legs"],["drive","Drive"]],
  snareStands:  [["tilter","Tilter"],["height","Height"]],
  cymbalStands: [["type","Type"],["note","Notes"]],
};

const TECHNOLOGIES = [
  {id:"SSC",  icon:"⬡",name:"SSC",       full:"Specialized Shell Configuration",   usedOn:"Collector's (Maple)",           desc:"John Good's system: each drum size receives its optimal grain orientation — VLT, HVLT, VLX, or X-Shell — resulting in harmonic balance and tonal cohesion across the full kit."},
  {id:"HVX",  icon:"✕",name:"HVX",       full:"Horizontal Vertical X-ply",         usedOn:"Performance Series",            desc:"Horizontal, vertical and diagonal (X) plies combined. Lowers fundamental pitch maximally — the signature DW punch, warmth and resonance for live performance."},
  {id:"HVLT", icon:"≡",name:"HVLT",      full:"Horizontal Vertical Low Timbre",    usedOn:"Design Series · select Collector's",desc:"Horizontal outer ply + all-vertical remaining plies. Classic maple tone and punch with healthy resonance. Thicker 1/32\" plies."},
  {id:"VLT",  icon:"∥",name:"VLT",       full:"Vertical Low Timbre",               usedOn:"Collector's 10–13\" toms · DWe",desc:"All plies cut vertically. Reduces shell tension, provides low-end punch with maximum resonance and attack. Standard on Collector's mid-sized toms."},
  {id:"VLX",  icon:"⋉",name:"VLX",       full:"Vertical Low Timbre X-ply",         usedOn:"Collector's 16–18\" toms · 22\"+ BD",desc:"Vertical + diagonal (X) plies. Applied to larger sizes for deeper, more open fundamentals in the SSC formula."},
  {id:"XSHELL",icon:"✗",name:"X-Shell",  full:"X-Shell (diagonal grain)",          usedOn:"Collector's 8\" tom · 14–15\" tom",desc:"All plies cut diagonally. Lowers fundamental pitch further than VLT, maximises resonance. Used on specific drum sizes in SSC."},
  {id:"STM",  icon:"◎",name:"STM",       full:"Suspension Tom Mount",              usedOn:"All DW kits",                   desc:"Patent #5520083. No washers or grommets around the lug rod receiver — the shell vibrates completely freely. Eliminates choking, stabilises tuning."},
  {id:"TP",   icon:"⌇",name:"True-Pitch",full:"True-Pitch® Tension Rods",          usedOn:"All DW kits",                   desc:"5mm thread pitch = ~20% more threads per mm than industry standard. The most precise production drum tuning system available."},
  {id:"MAG",  icon:"⚙",name:"MAG",       full:"Magnetic Assisted Gear Throw-Off",  usedOn:"All DW snare drums",            desc:"Magnetic force assists the throw-off mechanism — smooth, positive engage/disengage with zero clunking. The most reliable snare strainer in production drums."},
  {id:"TH",   icon:"▬",name:"True-Hoop", full:"True Hoop™ (Graduated)",           usedOn:"Collector's Series",            desc:"Precision-crafted graduated hoops that distribute tension evenly across the full bearing surface. Slightly heavier than flanged hoops, with improved feel and response."},
  {id:"EZC",  icon:"◑",name:"EZ Cam",    full:"EZ Adjust Cam",                     usedOn:"9000 Series pedals",            desc:"Morph between Accelerator (D-shape, quick response) and Turbo (rounded, smooth traditional feel) cam profiles — or anything in between — tool-free."},
  {id:"FRD",  icon:"⊙",name:"FRD",       full:"Free-Floating Rotor Drive",         usedOn:"9000 Series pedals",            desc:"The shaft turns independently of the rotor. Energy transfers directly from footboard to beater with minimum friction loss. Ball bearings throughout."},
  {id:"DEC",  icon:"◉",name:"DEC",       full:"Double Eccentric Cam",              usedOn:"9000 Series hi-hat stands",     desc:"Patented cam design that amplifies cymbal movement relative to footboard travel — dramatically increases sensitivity and response feel."},
  {id:"3PT",  icon:"△",name:"3-Pivot",   full:"Tri-Pivot Toe Clamp",              usedOn:"9000 Series pedals",            desc:"Patent #8330032. Three self-aligning rubber pads grip any counter hoop diameter. Rock-solid, no-slip connection between pedal and bass drum."},
];

/* ─────────────────────────────────────────────────────────────────────────────
   SMALL REUSABLE COMPONENTS
───────────────────────────────────────────────────────────────────────────── */

const TIER_LABELS = {intermediate:"INTERMEDIATE",professional:"PROFESSIONAL",flagship:"CUSTOM FLAGSHIP",specialist:"SPECIALIST",entry:"ENTRY",mid:"MID",ultra:"ULTRA"};

function TierBadge({tier}) {
  return <span className={`tier-badge tier-${tier}`}>{TIER_LABELS[tier] || tier.toUpperCase()}</span>;
}

function Price({msrp, msrp_from, sm}) {
  return (
    <span className={sm ? "price price-sm" : "price"}>
      {msrp_from ? `from $${msrp_from.toLocaleString()}` : `$${(msrp||0).toLocaleString()}`}
    </span>
  );
}

function SLabel({children}) {
  return <span className="section-label t-mono t-label">{children}</span>;
}

function GoldRule() { return <div className="gold-rule"/>; }

function Swatch({f, active, onClick}) {
  const rich = ["sparkle","exotic","burst","metallic"].includes(f.type);
  return (
    <button
      className={`swatch${active?" active":""}`}
      title={f.name}
      onClick={onClick}
      style={{background: rich ? `radial-gradient(circle at 36% 36%, ${f.hex}ff, ${f.hex}55)` : f.hex}}
    />
  );
}

function SpecRow({k, v}) {
  if (!v) return null;
  return (
    <div className="spec-row">
      <span className="spec-key t-mono">{k}</span>
      <span className="spec-val">{v}</span>
    </div>
  );
}

function TagList({tags}) {
  return (
    <div className="flex-wrap" style={{marginTop:14}}>
      {tags.map(t => <span key={t} className="tag-pill">{t}</span>)}
    </div>
  );
}

function TierDot({tier}) {
  return <span className="tier-dot" style={{background:`var(--tier-${tier}-fg)`}}/>;
}

/* ─────────────────────────────────────────────────────────────────────────────
   SHELL ACCORDION ITEM
───────────────────────────────────────────────────────────────────────────── */
function ShellItem({s}) {
  const [finish, setFinish] = useState(s.finishes[0]);
  const rich = ["sparkle","exotic","burst","metallic"].includes(finish.type);
  const thumbBg = rich ? `radial-gradient(circle at 36% 36%, ${finish.hex}ff, ${finish.hex}55)` : finish.hex;

  return (
    <AccordionItem value={s.id} className="acc-item">
      <AccordionTrigger className="acc-trigger">
        <div className="shell-trigger-inner">
          <div className="shell-thumb" style={{background:thumbBg}}/>
          <div className="shell-meta">
            <div className="shell-name-row">
              <span className="t-serif" style={{fontSize:19, fontWeight:600}}>{s.name}</span>
              <TierBadge tier={s.tier}/>
            </div>
            <div className="t-mono t-micro c-secondary" style={{marginTop:3}}>{s.shell} · {s.madeIn}</div>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent>
        <div style={{padding:"0 20px 24px"}}>
          <div className="grid-2">

            {/* LEFT — spec sheet */}
            <div>
              <SLabel>Shell Specification</SLabel><GoldRule/>
              <SpecRow k="Wood"       v={s.wood}/>
              <SpecRow k="Tech"       v={s.grainTech}/>
              <SpecRow k="Edges"      v={s.bearingEdge}/>
              <SpecRow k="Lugs"       v={s.lugs}/>
              <SpecRow k="Hoops"      v={s.hoops}/>
              <SpecRow k="Tom Mount"  v={s.mount}/>
              <SpecRow k="Tuning"     v={s.tuning}/>
              <SpecRow k="Snare"      v={s.snare}/>
              <SpecRow k="Origin"     v={s.madeIn}/>
              <SpecRow k="HW Colours" v={s.hwColors}/>
              <SpecRow k="Warranty"   v={s.warranty}/>

              <div style={{marginTop:18}}>
                <SLabel>Tone Profile</SLabel><GoldRule/>
                <div className="tone-callout">{s.tone}</div>
              </div>

              <TagList tags={s.tags}/>
              {s.notes && <p className="notes-text">{s.notes}</p>}
            </div>

            {/* RIGHT — finishes + packs */}
            <div>
              <SLabel>
                Finish · <span style={{color:"var(--text-primary)"}}>{finish.name}</span>
                <span className="c-dim" style={{marginLeft:8}}>{finish.type.replace(/_/g," ")}</span>
              </SLabel>
              <GoldRule/>
              <div className="swatch-wrap">
                {s.finishes.map(f => <Swatch key={f.id} f={f} active={finish.id===f.id} onClick={()=>setFinish(f)}/>)}
              </div>

              <SLabel>Shell Packs</SLabel><GoldRule/>
              {s.packs.map((p,i) => (
                <div key={i} className="pack-row">
                  <div>
                    <div className="t-mono" style={{fontSize:12,color:"var(--text-primary)",fontWeight:500}}>{p.config}</div>
                    <div className="pack-dims">
                      {[p.bd&&`BD ${p.bd}`, p.toms&&`T ${p.toms}`, p.ft&&`FT ${p.ft}`, p.snare&&`SD ${p.snare}`].filter(Boolean).join(" · ")}
                    </div>
                    {p.note && <div className="pack-note">{p.note}</div>}
                  </div>
                  <Price msrp={p.msrp} msrp_from={p.msrp_from}/>
                </div>
              ))}

              {s.subSeries && (
                <div style={{marginTop:20}}>
                  <SLabel>Sub-Series</SLabel><GoldRule/>
                  {s.subSeries.map(ss => (
                    <div key={ss.name} className="subseries-row">
                      <div style={{fontSize:13,color:"var(--text-primary)"}}>{ss.name}</div>
                      <div className="t-mono t-micro c-secondary" style={{marginTop:2}}>{ss.shell}</div>
                      <div className="t-small c-secondary" style={{marginTop:3,fontStyle:"italic"}}>{ss.tone}</div>
                    </div>
                  ))}
                </div>
              )}

              {s.electronics && (
                <div style={{marginTop:20}}>
                  <SLabel>Electronics — DrumLink™</SLabel><GoldRule/>
                  {Object.entries(s.electronics).filter(([k])=>k!=="extras").map(([k,v]) => (
                    <div key={k} className="spec-row">
                      <span className="spec-key t-mono" style={{textTransform:"capitalize"}}>{k}</span>
                      <span className="spec-val">{v}</span>
                    </div>
                  ))}
                  {s.electronics.extras.map(e => (
                    <div key={e} className="t-small c-secondary" style={{padding:"2px 0"}}>· {e}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   SNARE GROUP
───────────────────────────────────────────────────────────────────────────── */
function SnareGroup({g}) {
  return (
    <AccordionItem value={g.id} className="acc-item">
      <AccordionTrigger className="acc-trigger">
        <div style={{flex:1,textAlign:"left",paddingRight:10}}>
          <span className="t-serif" style={{fontSize:17,fontWeight:600}}>{g.series}</span>
          {g.description && <div className="t-mono t-micro c-secondary" style={{marginTop:2,fontWeight:400}}>{g.description}</div>}
        </div>
        <span className="t-mono t-micro c-secondary" style={{marginRight:10,flexShrink:0}}>{g.models.length} models</span>
      </AccordionTrigger>
      <AccordionContent>
        <div style={{padding:"0 20px 24px"}}>
          <div className="snare-meta">
            {[["Strainer",g.strainer],["Hoops",g.hoops],["Shell",g.shellThickness],["HW Options",g.hwOptions]].map(([k,v])=>v&&(
              <div key={k} className="snare-meta-item t-mono">
                <span>{k}: </span>{v}
              </div>
            ))}
          </div>
          <Separator style={{marginBottom:16}}/>
          {g.models.map((m,i) => (
            <div key={m.id}>
              {i>0 && <Separator style={{margin:"12px 0"}}/>}
              <div className="model-row">
                <div className="snare-swatch" style={{background:m.hex}}/>
                <div className="model-info">
                  <div className="model-name-row">
                    <span className="t-mono" style={{fontSize:13,color:"var(--text-primary)",fontWeight:500}}>{m.name}</span>
                    {m.badge && (
                      <Badge variant="outline" className="badge-accent">{m.badge}</Badge>
                    )}
                  </div>
                  <div className="t-mono t-micro c-secondary" style={{marginTop:2}}>{m.material}</div>
                  <div className="t-small" style={{marginTop:4,fontStyle:"italic",color:"hsl(var(--foreground)/0.52)"}}>{m.tone}</div>
                </div>
                <Price msrp={m.msrp} msrp_from={m.msrp_from} sm/>
              </div>
            </div>
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   HARDWARE TABLE ROW
───────────────────────────────────────────────────────────────────────────── */
function HwRow({item, extraCols}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TableRow onClick={()=>setOpen(!open)} className={open?"hw-open":""}>
        <TableCell>
          <div className="flex-row" style={{gap:8}}>
            <TierDot tier={item.tier}/>
            <span className="t-mono" style={{fontSize:12,color:"var(--text-primary)",fontWeight:500}}>{item.label}</span>
          </div>
        </TableCell>
        <TableCell><TierBadge tier={item.tier}/></TableCell>
        {extraCols.map(col => (
          <TableCell key={col} className="t-mono" style={{fontSize:12,color:"var(--text-secondary)"}}>{item[col] ?? "—"}</TableCell>
        ))}
        <TableCell style={{textAlign:"right"}}><Price msrp={item.price} sm/></TableCell>
        <TableCell style={{color:"var(--text-secondary)",width:28,textAlign:"center"}}>
          {item.features ? (open?"▾":"▸") : ""}
        </TableCell>
      </TableRow>
      {open && item.features && (
        <TableRow className="hw-expand-row">
          <TableCell colSpan={4+extraCols.length}>
            <div className="flex-wrap" style={{gap:5,marginBottom:item.cam||item.note?8:0}}>
              {item.features.map(f => <span key={f} className="feature-chip">{f}</span>)}
            </div>
            {item.cam  && <div className="t-mono t-micro c-secondary">Cam: {item.cam}</div>}
            {item.note && <div className="t-small c-secondary" style={{marginTop:4,fontStyle:"italic"}}>{item.note}</div>}
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   TECHNOLOGY CARD
───────────────────────────────────────────────────────────────────────────── */
function TechCard({t}) {
  const [open, setOpen] = useState(false);
  return (
    <Card onClick={()=>setOpen(!open)} className={`tech-card${open?" tc-open":""}`}>
      <CardHeader style={{paddingBottom:8}}>
        <div className="flex-row" style={{alignItems:"flex-start",gap:12}}>
          <span className="tech-icon">{t.icon}</span>
          <div style={{flex:1}}>
            <div className="flex-row" style={{gap:8,flexWrap:"wrap"}}>
              <span className="t-mono tech-name">{t.name}</span>
              <span className="t-mono tech-id">{t.id}</span>
            </div>
            <CardDescription className="tech-full">{t.full}</CardDescription>
          </div>
        </div>
      </CardHeader>
      {open && (
        <CardContent style={{paddingTop:0}}>
          <Separator style={{marginBottom:12}}/>
          <p className="tech-body">{t.desc}</p>
          <div className="tech-used t-mono">Used on: <span>{t.usedOn}</span></div>
        </CardContent>
      )}
    </Card>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   FILTER BAR
───────────────────────────────────────────────────────────────────────────── */
function FilterBar({options, active, onChange}) {
  return (
    <div className="filter-bar">
      {options.map(([val,label,count]) => (
        <Button key={val} variant="outline" size="sm"
          onClick={()=>onChange(val)}
          className={`filter-btn${active===val?" on":""}`}
        >
          {label}
          {count!==undefined && <span className="filter-count">{count}</span>}
        </Button>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   APP
───────────────────────────────────────────────────────────────────────────── */
const SHELL_TIERS = ["all","intermediate","professional","flagship","specialist"];
const HW_SECTIONS = [["pedals","PEDALS"],["hihats","HI-HAT STANDS"],["snareStands","SNARE STANDS"],["cymbalStands","CYMBAL STANDS"]];

export default function App() {
  const [tierFilter, setTierFilter] = useState("all");
  const [hwSection,  setHwSection]  = useState("pedals");

  const shellOpts = SHELL_TIERS.map(t => [
    t,
    t.toUpperCase(),
    t==="all" ? SHELLS.length : SHELLS.filter(s=>s.tier===t).length,
  ]);

  const filteredShells = tierFilter==="all" ? SHELLS : SHELLS.filter(s=>s.tier===tierFilter);
  const hwItems = HW_DATA[hwSection] || [];
  const hwCols  = HW_COLS[hwSection]  || [];

  return (
    <div className="dw">
      <style>{CSS}</style>

      {/* ── HEADER ─────────────────────────────────────────────────────── */}
      <header className="site-header">
        <div className="container">
          <div className="header-inner">
            <div>
              <div className="t-mono t-label c-secondary" style={{marginBottom:8}}>
                Drum Workshop · Est. 1972 · Oxnard, California
              </div>
              <h1 className="t-serif t-hero"
                style={{background:"linear-gradient(135deg, hsl(38 80% 68%), hsl(38 60% 44%))", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent"}}>
                DW Drums
              </h1>
              <div className="t-mono" style={{fontSize:11,color:"var(--gold)",letterSpacing:"0.2em",marginTop:6}}>
                Product Database — 2024/25
              </div>
            </div>
            <div className="header-byline">
              <div className="t-small c-secondary" style={{marginBottom:4}}>The Wood Whisperer</div>
              <div className="t-serif-italic" style={{fontSize:18,color:"var(--text-primary)"}}>John Good</div>
              <div className="t-mono t-micro c-secondary" style={{marginTop:3}}>Director of Shell Manufacturing</div>
            </div>
          </div>

          {/* Tier legend */}
          <div className="tier-strip">
            {["intermediate","professional","flagship","specialist"].map(t => (
              <TierBadge key={t} tier={t}/>
            ))}
          </div>
        </div>
      </header>

      {/* ── MAIN ───────────────────────────────────────────────────────── */}
      <main className="container" style={{paddingTop:0}}>
        <Tabs defaultValue="shells">
          <TabsList>
            {[["shells","Shell Series"],["snares","Snare Drums"],["hardware","Hardware"],["tech","Technology"]].map(([v,l]) => (
              <TabsTrigger key={v} value={v}>{l}</TabsTrigger>
            ))}
          </TabsList>

          {/* SHELLS */}
          <TabsContent value="shells" style={{paddingTop:24}}>
            <FilterBar options={shellOpts} active={tierFilter} onChange={setTierFilter}/>
            <Accordion type="single" collapsible className="fade-up">
              {filteredShells.map(s => <ShellItem key={s.id} s={s}/>)}
            </Accordion>
          </TabsContent>

          {/* SNARES */}
          <TabsContent value="snares" style={{paddingTop:24}}>
            <p className="t-body c-secondary" style={{marginBottom:20}}>
              Every DW snare includes the <span className="c-accent">MAG throw-off</span> and <span className="c-accent">True-Pitch® tension rods</span> — from Design Series right through to the Custom Shop.
            </p>
            <Accordion type="single" collapsible defaultValue="cs-wood" className="fade-up">
              {SNARES.map(g => <SnareGroup key={g.id} g={g}/>)}
            </Accordion>
          </TabsContent>

          {/* HARDWARE */}
          <TabsContent value="hardware" style={{paddingTop:24}}>
            <FilterBar options={HW_SECTIONS} active={hwSection} onChange={setHwSection}/>

            <div className="tier-legend">
              {["entry","mid","flagship","ultra"].map(t => (
                <div key={t} className="tier-legend-item">
                  <TierDot tier={t}/>
                  <span className="t-mono t-micro c-secondary">{t.toUpperCase()}</span>
                </div>
              ))}
            </div>

            <Card className="card-hw fade-up">
              <Table className="hw-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Model</TableHead>
                    <TableHead>Tier</TableHead>
                    {hwCols.map(([,l]) => <TableHead key={l}>{l}</TableHead>)}
                    <TableHead style={{textAlign:"right"}}>MSRP</TableHead>
                    <TableHead style={{width:28}}/>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {hwItems.map(item => (
                    <HwRow key={item.id} item={item} extraCols={hwCols.map(([k])=>k)}/>
                  ))}
                </TableBody>
              </Table>
            </Card>

            {hwSection==="pedals" && (
              <Card className="card-pack fade-up" style={{marginTop:14}}>
                <CardHeader style={{paddingBottom:6}}>
                  <div className="t-mono t-label c-accent" style={{marginBottom:6}}>Hardware Pack</div>
                  <CardTitle className="t-serif" style={{fontSize:21}}>DW 5000PK5</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="t-small" style={{lineHeight:1.8}}>
                    DWCP5000AD4 single pedal · DWCP5500TD 2-leg hi-hat stand · DWCP5300 snare stand · DWCP5700 straight cymbal stand · DWCP5791 combo tom/cymbal stand ×2
                  </CardDescription>
                  <div className="pack-callout-price">$899</div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* TECHNOLOGY */}
          <TabsContent value="tech" style={{paddingTop:24}}>
            <p className="t-body c-secondary" style={{marginBottom:22}}>
              DW holds more drum-related patents than any other manufacturer. Click any card to read the full description.
            </p>
            <div className="grid-tech fade-up">
              {TECHNOLOGIES.map(t => <TechCard key={t.id} t={t}/>)}
            </div>
          </TabsContent>

        </Tabs>
      </main>

      {/* ── FOOTER ─────────────────────────────────────────────────────── */}
      <footer className="site-footer">
        <div className="container">
          <p className="footer-text">
            DW Drums Product Database · All prices MSRP USD · Custom Shop prices vary by specification · 2024/25
          </p>
        </div>
      </footer>
    </div>
  );
}
