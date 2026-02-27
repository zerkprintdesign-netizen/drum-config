# 🥁 Drum Kit Configurator — Project Specification
> **Reference document for Claude Code.** Read this file in full before writing any code.
> Last updated: February 2026

---

## 1. Project Overview

A free, web-based drum kit configurator that allows users to browse major drum, cymbal, hardware, and Latin percussion brands and build a virtual drum kit setup. The primary audiences are:

- **Professional drummers** — building a tour kit or spec sheet
- **Hobbyists** — dreaming and planning future purchases
- **Gigging drummers** — configuring their live setup and exporting a backline/stage plot PDF to send to venues or sound engineers

The site is free to users. Revenue comes from brand advertising, sponsored product listings, official brand pages (paid B2B), and affiliate links to retailers (Thomann, Sweetwater, Guitar Center).

**Key differentiator over competitors (e.g. Drumstructor):** Simpler UX, broader brand/product database, Latin percussion support, and a professional-grade PDF export feature for venues and sound engineers.

---

## 2. Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | **Next.js 14** (App Router) | SSR + static pages, excellent SEO |
| Styling | **Tailwind CSS** | Utility-first, rapid UI development |
| Canvas / Stage Plot | **Konva.js** (`react-konva`) | 2D drag-and-drop kit canvas |
| Animation | **Framer Motion** | Page transitions and UI polish |
| Database & Auth | **Supabase** | PostgreSQL, Auth, Storage, free tier |
| PDF Export | **@react-pdf/renderer** | Venue/backline sheet generation |
| Deployment | **Vercel** | Free tier, auto-deploy from GitHub |
| Language | **TypeScript** | Strict mode enabled |
| Package Manager | **pnpm** | Preferred for speed |

---

## 3. Database Schema (Supabase / PostgreSQL)

### 3.1 `brands`
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
name        text NOT NULL          -- e.g. "Pearl", "Zildjian"
slug        text UNIQUE NOT NULL   -- e.g. "pearl", "zildjian"
logo_url    text                   -- hosted in Supabase Storage
website     text
category    text[]                 -- ['drums','hardware'], ['cymbals'], etc.
is_featured boolean DEFAULT false  -- paid featured placement
created_at  timestamptz DEFAULT now()
```

### 3.2 `categories`
```sql
id          uuid PRIMARY KEY DEFAULT gen_random_uuid()
name        text NOT NULL          -- e.g. "Kick Drum", "Crash Cymbal"
slug        text UNIQUE NOT NULL   -- e.g. "kick-drum", "crash-cymbal"
group       text NOT NULL          -- "drums" | "cymbals" | "hardware" | "latin"
sort_order  int DEFAULT 0
icon        text                   -- icon name or SVG string
```

### 3.3 `products`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
brand_id      uuid REFERENCES brands(id)
category_id   uuid REFERENCES categories(id)
name          text NOT NULL            -- e.g. "Masters Maple Complete"
model_code    text                     -- e.g. "MMX"
description   text
sizes         text[]                   -- e.g. ["18x22", "10x12", "11x13"]
materials     text[]                   -- e.g. ["Maple", "Birch"]
finishes      text[]                   -- e.g. ["Gloss Lacquer", "Satin"]
image_url     text                     -- product image
msrp_gbp      numeric(10,2)
msrp_usd      numeric(10,2)
affiliate_url text                     -- Thomann / Sweetwater link
specs         jsonb                    -- flexible key/value pairs
is_active     boolean DEFAULT true
created_at    timestamptz DEFAULT now()
```

### 3.4 `kits`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
user_id       uuid REFERENCES auth.users(id) ON DELETE CASCADE
name          text NOT NULL DEFAULT 'My Kit'
description   text
is_public     boolean DEFAULT false
share_slug    text UNIQUE              -- short random slug for share URL
canvas_state  jsonb                   -- full Konva stage JSON snapshot
created_at    timestamptz DEFAULT now()
updated_at    timestamptz DEFAULT now()
```

### 3.5 `kit_items`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
kit_id        uuid REFERENCES kits(id) ON DELETE CASCADE
product_id    uuid REFERENCES products(id)
quantity      int DEFAULT 1
size_selected text                    -- which size option the user chose
finish_selected text
canvas_x      numeric                 -- position on stage plot canvas
canvas_y      numeric
canvas_rotation numeric DEFAULT 0
notes         text                    -- user notes per item
sort_order    int DEFAULT 0
```

### 3.6 `ads`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
brand_id      uuid REFERENCES brands(id)
placement     text                    -- "sidebar" | "banner" | "category-top"
image_url     text
link_url      text
active_from   date
active_until  date
is_active     boolean DEFAULT true
```

---

## 4. Site Architecture & Pages

```
/                          → Homepage (hero, features, CTA, featured kits)
/builder                   → Main kit builder (protected or guest with save prompt)
/kit/[share_slug]          → Public shared kit view (read-only)
/kits                      → User's saved kits (auth required)
/brands                    → Brand directory
/brands/[slug]             → Individual brand page
/showcase                  → Community public kits
/about                     → About / how to use
/advertise                 → Advertiser information page
```

---

## 5. Builder UI — Detailed Specification

The builder is the core feature. It is a **single-page, three-panel layout**.

### 5.1 Left Panel — Product Browser (320px wide)
- Tab bar: **Drums | Cymbals | Hardware | Latin**
- Within each tab, a list of sub-categories (e.g. under Drums: Kick, Snare, Rack Tom, Floor Tom, Bass Drum)
- Brand filter dropdown at the top (multi-select)
- Search input
- Product cards showing: thumbnail image, brand name, model name, size options, "Add to Kit" button
- Clicking "Add to Kit" places the item on the canvas and adds it to the right-panel list

### 5.2 Centre Panel — Stage Plot Canvas
- A **Konva.js canvas** representing a top-down view of a drum riser/stage area
- Default canvas size: 1200 × 800 logical units, displayed responsively
- Items placed on the canvas are represented by **overhead-view SVG icons** (kick drum, snare, tom, hi-hat, crash, ride, floor tom, etc.)
- Each canvas item is **draggable** and **rotatable** (right-click or handle)
- Items snap to a subtle grid (optional, toggleable)
- Toolbar above canvas:
  - Zoom in / Zoom out / Reset view
  - Toggle grid snap
  - Undo / Redo (10-step history)
  - Clear canvas
- Canvas background: dark drum-riser graphic (optional toggle to blank/plain)

### 5.3 Right Panel — Kit List & Actions (320px wide)
- Live list of all items currently in the kit
- Each item shows: thumbnail, brand, name, size selected, quantity control (+/−), remove button, notes field
- **Totals section** at the bottom: item count, estimated total cost (GBP / USD toggle)
- **Action buttons:**
  - 💾 Save Kit (prompts login if not authenticated)
  - 📤 Share Kit (generates share link, copies to clipboard)
  - 📄 Export PDF (opens export modal — see Section 6)
  - 🔗 Affiliate links button (opens modal with buy links for all items)

---

## 6. PDF Export — Venue / Backline Sheet

This is the **killer feature**. It must be professional enough that a sound engineer or venue would genuinely use it.

### Export Modal Fields (user fills in before generating):
- Drummer / Artist name
- Band name
- Venue name
- Show date
- Contact email / phone
- Notes for engineer (free text)

### PDF Content:
1. **Header** — Site logo, "Backline Specification Sheet", artist/venue/date info
2. **Stage Plot Diagram** — exported snapshot of the Konva canvas (PNG embedded in PDF)
3. **Full Item List** — table with columns: Category | Brand | Model | Size | Qty | Notes
4. **Hardware List** — filtered sub-section showing all stands, pedals, hardware
5. **Suggested Microphone Positions** — auto-generated based on kit contents (e.g. kick → AKG D112 or Beta 52, snare → SM57, hi-hat → SM81, overhead suggestion)
6. **Footer** — "Generated with [Site Name]", site URL, date generated

Use `@react-pdf/renderer` for all PDF generation. Run client-side (no server needed).

---

## 7. Product Data — Brands to Seed at Launch

### Drums
Pearl, DW (Drum Workshop), Tama, Ludwig, Sonor, Yamaha, Mapex, Gretsch, Orange County Drum & Percussion, Premier, Canopus, Truth Custom Drums, Brady, Craviotto, Noble & Cooley

### Cymbals
Zildjian, Sabian, Meinl, Paiste, Istanbul Agop, Istanbul Mehmet, Bosphorus, Dream, Agean, Diril, Masterwork

### Hardware & Pedals
Pearl, DW, Tama, Yamaha, Gibraltar, Ludwig, Trick Drums, Axis Percussion, Sonor, Mapex, Ahead

### Latin & World Percussion
LP (Latin Percussion), Meinl, Toca, Remo, Pearl, Rhythmtech, Gon Bops, Schlagwerk

---

## 8. Overhead SVG Icons Needed (for canvas)

Each icon should be a clean, simple top-down/overhead view SVG:

- Kick drum (circular, large)
- Snare drum (circular, medium, with snare lines detail)
- Rack tom (circular, small/medium)
- Floor tom (circular, medium/large, with legs)
- Hi-hat (two overlapping circles on a stand — simplified)
- Crash cymbal (thin oval/circle, angled)
- Ride cymbal (larger thin oval/circle)
- China cymbal (irregular shape)
- Splash cymbal (small circle)
- Drum throne (circular seat shape)
- Bass drum pedal (rectangular, positioned in front of kick)
- Double bass pedal
- Snare stand
- Boom cymbal stand
- Straight cymbal stand
- Cowbell
- Tambourine
- Conga (tall oval)
- Bongo (two small ovals joined)
- Djembe
- Cajon (square/rectangle)

Store icons as React SVG components in `/components/canvas/icons/`.

---

## 9. Sharing & URLs

- When a kit is saved as public, a unique 8-character `share_slug` is generated (e.g. `abc1xyz2`)
- Public URL: `yourdomain.com/kit/abc1xyz2`
- This page is fully server-rendered (SSR via Next.js) for SEO and easy sharing
- Page shows: kit name, drummer name (optional), all items, a read-only canvas view, and a "Build your own" CTA button
- Open Graph meta tags are generated for rich social media previews

---

## 10. Authentication

Use **Supabase Auth** with the following providers:
- Email / password (magic link preferred — passwordless)
- Google OAuth
- GitHub OAuth (optional — drummers may not use GitHub, but keep for dev convenience)

Guest users can use the builder fully but are prompted to save/sign in when they try to save or export. The kit state is preserved in `localStorage` during a guest session.

---

## 11. Advertising Integration

- Ad placements are defined in the `ads` table and fetched server-side
- Placements: `"sidebar"` (right of builder on large screens), `"banner"` (top of browse pages), `"category-top"` (top of each category in the browser panel)
- Ads are simple image + link — no third-party ad network required initially
- Build an `/admin` route (password-protected) for managing ads and featured brands

---

## 12. Affiliate Link Strategy

- Each `product` record has an `affiliate_url` field
- Priority retailers: **Thomann** (EU/UK), **Sweetwater** (US), **Guitar Center** (US), **PMT Online** (UK)
- The "Buy Links" modal shows the affiliate link for the user's detected locale
- Use a simple geolocation check (Vercel Edge) to determine GBP vs USD display and retailer priority

---

## 13. File & Folder Structure

```
/app
  /page.tsx                  → Homepage
  /builder/page.tsx          → Main builder
  /kit/[slug]/page.tsx       → Shared kit view
  /kits/page.tsx             → User's saved kits
  /brands/page.tsx           → Brand directory
  /brands/[slug]/page.tsx    → Brand page
  /showcase/page.tsx         → Community showcase
  /api/kits/route.ts         → Kit CRUD API
  /api/export/route.ts       → PDF generation endpoint (if SSR needed)

/components
  /builder
    BuilderLayout.tsx        → Three-panel layout wrapper
    ProductBrowser.tsx       → Left panel
    KitCanvas.tsx            → Centre Konva canvas
    KitList.tsx              → Right panel list
    ExportModal.tsx          → PDF export modal
    ShareModal.tsx           → Share link modal
  /canvas
    /icons                   → All overhead SVG drum icons
    CanvasItem.tsx            → Draggable canvas item wrapper
    CanvasToolbar.tsx         → Zoom, undo, grid controls
  /ui                        → Shared UI components (Button, Modal, Input, etc.)
  /pdf
    BacklineSheet.tsx         → React-PDF document component

/lib
  supabase.ts                → Supabase client
  pdf-helpers.ts             → PDF generation utilities
  mic-suggestions.ts         → Auto mic suggestion logic
  canvas-helpers.ts          → Konva utilities

/types
  index.ts                   → Shared TypeScript interfaces

/public
  /brand-logos               → Brand logo images
  /icons                     → Static icons

supabase/
  /migrations                → SQL migration files
  seed.sql                   → Seed data for brands/categories/products
```

---

## 14. Build Phases

### Phase 1 — Foundation
- [ ] Next.js 14 + Tailwind + TypeScript project setup
- [ ] Supabase project + schema migrations
- [ ] Seed data: 5 brands, all categories
- [ ] Product browser UI (left panel, static)
- [ ] Basic kit list (right panel, no canvas)
- [ ] Supabase Auth (magic link + Google)

### Phase 2 — Core Builder
- [ ] Konva.js canvas integration
- [ ] Overhead SVG icons for all drum types
- [ ] Drag-and-drop placement on canvas
- [ ] Undo/redo system
- [ ] Save kit to Supabase
- [ ] Guest session with localStorage

### Phase 3 — Export & Sharing
- [ ] Share slug generation and public kit page
- [ ] Open Graph meta tags
- [ ] PDF export with React-PDF
- [ ] Export modal (user fills in venue/date details)
- [ ] Auto mic suggestion logic

### Phase 4 — Polish & Revenue
- [ ] Full brand/product database (all brands listed in Section 7)
- [ ] Community showcase page
- [ ] Ad placement components
- [ ] Affiliate link modal
- [ ] Admin panel (/admin)
- [ ] Mobile-responsive builder (simplified canvas on mobile)

---

## 15. Suggested Claude Code Prompts (in order)

Use these prompts sequentially in Claude Code sessions:

**Session 1:**
> "Create a new Next.js 14 project using the App Router with TypeScript, Tailwind CSS, and pnpm. Install and configure Supabase (`@supabase/supabase-js`, `@supabase/ssr`). Create the database schema from the spec in DRUMKIT_CONFIGURATOR_SPEC.md — generate SQL migration files for all tables: brands, categories, products, kits, kit_items, and ads."

**Session 2:**
> "Using the project structure in DRUMKIT_CONFIGURATOR_SPEC.md, build the three-panel BuilderLayout component. Left panel: ProductBrowser with tab navigation (Drums, Cymbals, Hardware, Latin), brand filter, and product cards that fetch from Supabase. Right panel: KitList showing selected items with quantity controls. Centre: a placeholder grey canvas area for now."

**Session 3:**
> "Integrate react-konva into the centre panel of the builder. Create overhead-view SVG icons for: kick drum, snare, rack tom, floor tom, hi-hat, crash cymbal, ride cymbal, and drum throne. Each icon should be a React component. Implement drag-and-drop placement on the canvas when the user clicks 'Add to Kit' in the product browser."

**Session 4:**
> "Implement kit saving and sharing. When a user saves a kit, store the kit data and Konva canvas JSON to Supabase. Generate a unique 8-character share_slug. Create the public /kit/[slug] page with SSR, full item list, read-only canvas view, and Open Graph meta tags."

**Session 5:**
> "Build the PDF export feature using @react-pdf/renderer. Create a BacklineSheet component that takes kit data and user-filled venue/date fields and outputs a professional PDF. Include: header with artist/venue info, a table of all kit items by category, hardware sub-list, and auto-generated microphone suggestions based on kit contents (see mic-suggestions.ts logic in the spec)."

---

## 16. Key Design Decisions & Constraints

- **No 3D rendering** — keep it 2D overhead/stage-plot style. This is simpler to build, faster to load, and more useful to sound engineers than a 3D view.
- **Mobile first for browsing** — the builder is desktop-primary, but kit view pages must be fully mobile-responsive.
- **Performance** — product images must use Next.js `<Image>` with lazy loading. Canvas should only render visible items.
- **Accessibility** — all interactive elements must have ARIA labels. Canvas items must have keyboard navigation fallback.
- **Dark theme default** — the drum world is dark/moody. Use a dark UI with good contrast. Offer a light mode toggle.
- **British English** in all UI copy (e.g. "Colour", "Organise", "Centre").

---

*End of specification. Begin with Phase 1, Session 1.*
