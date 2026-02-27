# 🥁 Drum Kit Configurator — Project Specification

> **Reference document for Claude Code**
> Use this file to understand the full scope, architecture, data models, and feature set of the project before writing any code. Read it in full before beginning.

---

## 1. Project Overview

### What We Are Building
A free, web-based drum kit configurator that allows users to browse real drum, cymbal, hardware, and latin percussion products from all major brands, assemble their ideal kit on a visual stage-plot canvas, and export or share their configuration.

### Target Users
| User Type | Primary Need |
|---|---|
| **Professional Drummers** | Plan and document a tour or recording kit |
| **Gigging Drummers** | Configure their live setup; export a backline spec sheet for venues and sound engineers |
| **Hobbyists / Dreamers** | Browse and build their dream kit |
| **Sound Engineers / Venues** | Receive a shareable backline requirement document from a drummer |

### Key Differentiators vs. Drumstructor (drumstructor.com)
- Simpler, more intuitive UX (2D stage-plot canvas, not complex 3D)
- Comprehensive brand and product database (all major brands)
- Latin percussion included
- Free to use (ad-supported)
- **Venue/backline export** — shareable PDF and URL (unique feature)
- Affiliate links to purchase items (Thomann, Sweetwater, Guitar Center)

### Monetisation
1. Brand banner advertising (display ads, category-relevant)
2. Sponsored/featured product placements
3. Official Brand Listing subscriptions (brands manage their own pages)
4. Affiliate commission links (Thomann EU/UK, Sweetwater US, Guitar Center US)

---

## 2. Tech Stack

### Frontend
| Tool | Purpose |
|---|---|
| **Next.js 14** (App Router) | React framework, routing, SSR/SSG |
| **TypeScript** | Type safety throughout |
| **Tailwind CSS** | Utility-first styling |
| **Konva.js / React-Konva** | 2D canvas for the kit builder stage plot |
| **Framer Motion** | UI animations and transitions |
| **React Hook Form + Zod** | Form handling and validation |
| **Zustand** | Client-side state management (kit builder state) |

### Backend / Database
| Tool | Purpose |
|---|---|
| **Supabase** | PostgreSQL database, authentication, file storage, real-time |
| **Next.js API Routes** | Server-side logic, PDF generation endpoints |
| **Supabase Auth** | User accounts (email/password + Google OAuth) |

### Export & Sharing
| Tool | Purpose |
|---|---|
| **React-PDF (`@react-pdf/renderer`)** | Generate downloadable PDF backline sheets |
| **Nanoid** | Generate short unique share URLs |

### Deployment
| Tool | Purpose |
|---|---|
| **Vercel** | Hosting, CI/CD from GitHub, edge functions |
| **Supabase** (hosted) | Managed database and auth |
| **Cloudinary or Supabase Storage** | Product images |

---

## 3. Database Schema

### Tables

#### `brands`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
name          text NOT NULL UNIQUE          -- e.g. "Pearl", "Zildjian"
slug          text NOT NULL UNIQUE          -- e.g. "pearl", "zildjian"
logo_url      text                          -- brand logo image
website_url   text
country       text                          -- country of origin
is_sponsored  boolean DEFAULT false         -- paid featured brand
created_at    timestamptz DEFAULT now()
```

#### `categories`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
name          text NOT NULL UNIQUE          -- e.g. "Kick Drum", "Snare", "Hi-Hat Cymbal"
slug          text NOT NULL UNIQUE
type          text NOT NULL                 -- "drum" | "cymbal" | "hardware" | "latin"
icon_name     text                          -- icon identifier for UI
sort_order    int DEFAULT 0
```

#### `products`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
brand_id      uuid REFERENCES brands(id)
category_id   uuid REFERENCES categories(id)
name          text NOT NULL                 -- e.g. "Masters Maple Complete"
model_code    text                          -- manufacturer model reference
description   text
image_url     text
sizes         jsonb                         -- e.g. [{"diameter": 22, "depth": 18}, {"diameter": 20, "depth": 16}]
finishes      jsonb                         -- e.g. ["Natural Maple", "Jet Black", "Piano White"]
material      text                          -- e.g. "Maple", "Birch", "Brass"
msrp_gbp      numeric(10,2)
msrp_usd      numeric(10,2)
affiliate_url_thomann    text
affiliate_url_sweetwater text
is_active     boolean DEFAULT true
is_featured   boolean DEFAULT false
created_at    timestamptz DEFAULT now()
```

#### `users` (extends Supabase Auth)
```sql
id            uuid PRIMARY KEY REFERENCES auth.users(id)
display_name  text
avatar_url    text
is_pro        boolean DEFAULT false
created_at    timestamptz DEFAULT now()
```

#### `kits`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
user_id       uuid REFERENCES users(id)     -- null = anonymous/guest
title         text NOT NULL DEFAULT 'My Kit'
description   text
share_slug    text UNIQUE                   -- short URL e.g. "abc123" → /kit/abc123
is_public     boolean DEFAULT false
drummer_name  text                          -- for export sheet
canvas_data   jsonb                         -- full canvas layout state
created_at    timestamptz DEFAULT now()
updated_at    timestamptz DEFAULT now()
```

#### `kit_items`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
kit_id        uuid REFERENCES kits(id) ON DELETE CASCADE
product_id    uuid REFERENCES products(id)
quantity      int DEFAULT 1
selected_size jsonb                         -- e.g. {"diameter": 22, "depth": 18}
selected_finish text
canvas_x      numeric                       -- position on canvas
canvas_y      numeric
canvas_rotation numeric DEFAULT 0
notes         text                          -- e.g. "main kick", "side snare"
sort_order    int DEFAULT 0
created_at    timestamptz DEFAULT now()
```

#### `ad_placements`
```sql
id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
brand_id      uuid REFERENCES brands(id)
placement     text                          -- "sidebar", "category_banner", "builder_footer"
image_url     text
link_url      text
category_id   uuid REFERENCES categories(id) -- null = sitewide
is_active     boolean DEFAULT true
starts_at     timestamptz
ends_at       timestamptz
```

---

## 4. Site Architecture & Pages

```
/                           → Homepage (hero, feature overview, CTA)
/builder                    → Main kit builder (the core app)
/builder?kit=[share_slug]   → Load a specific shared kit
/kit/[share_slug]           → Public shareable view of a saved kit
/brands                     → Browse all brands
/brands/[slug]              → Individual brand page with their products
/categories/[slug]          → Browse all products in a category
/account                    → User dashboard (saved kits)
/account/kits/[id]          → Edit a saved kit
/api/export/pdf/[kit_id]    → Generate and return PDF backline sheet
/api/kits                   → CRUD for kits
/api/products               → Product search/filter endpoint
```

---

## 5. The Builder — Feature Specification

The builder is the core of the application. It is a full-page split-panel interface.

### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: Kit title (editable) | Save | Share | Export PDF   │
├──────────────┬──────────────────────────────┬───────────────┤
│  LEFT PANEL  │       CENTRE CANVAS          │  RIGHT PANEL  │
│  (300px)     │       (fluid)                │  (280px)      │
│              │                              │               │
│  Category    │   Stage-plot style 2D        │  Kit List     │
│  browser     │   canvas showing the         │               │
│              │   assembled kit from         │  Each item:   │
│  Brand       │   an overhead/isometric      │  - Name       │
│  filter      │   perspective                │  - Size       │
│              │                              │  - Finish     │
│  Product     │   Drag pieces to position    │  - Notes      │
│  grid with   │   them on stage              │  - Remove     │
│  thumbnails  │                              │               │
│              │   Click a piece to select    │  Total est.   │
│  [+ Add]     │   and edit properties        │  cost (MSRP)  │
│  button      │                              │               │
└──────────────┴──────────────────────────────┴───────────────┘
```

### Left Panel — Product Browser
- Category tabs at top: **Drums | Cymbals | Hardware | Latin**
- Brand filter dropdown (multi-select)
- Search bar (searches product name/model)
- Product cards with: image thumbnail, brand logo, name, size options, "+ Add to Kit" button
- Infinite scroll / pagination (20 items per page)

### Centre Canvas — Stage Plot
- Built with **React-Konva**
- Overhead-view SVG/PNG icons for each piece (kick, snare, toms, cymbals, stands, etc.)
- Drag to reposition pieces on the stage
- Click a piece to highlight it and show its properties in the right panel
- Zoom in/out controls
- "Reset layout" button (auto-arrange to a sensible default)
- Stage boundary rectangle with a drum rug graphic

### Right Panel — Kit Summary
- Scrollable list of all items in the kit
- Each item shows: small thumbnail, brand, name, selected size, selected finish
- Inline notes field per item (e.g. "main snare", "front-of-stage monitor tom")
- Quantity adjustment (+/−)
- Remove button (×)
- Section dividers by category
- **Total MSRP estimate** at the bottom (with disclaimer "approximate retail prices")
- **Affiliate buy links** per item (Thomann / Sweetwater icons)

### Header Actions
- **Kit title** — click to edit inline
- **Save** — saves to user account (prompts login if not authenticated)
- **Share** — generates a short URL (e.g. `kitplanner.com/kit/abc123`), copies to clipboard
- **Export PDF** — opens the export modal

---

## 6. PDF Export — Venue/Backline Sheet

This is a **key differentiator feature**. The exported PDF should look professional enough to hand to a venue or sound engineer.

### Export Modal (before generating PDF)
Fields the user fills in before export:
- Drummer / Artist Name
- Event / Tour Name
- Venue Name
- Date
- Contact email / phone
- Additional notes (e.g. "Please ensure all stands are Atlas or DW")

### PDF Layout

```
┌─────────────────────────────────────────────────────┐
│  [LOGO]        BACKLINE SPECIFICATION SHEET         │
│                                                     │
│  Artist: ____________   Event: _______________      │
│  Venue:  ____________   Date:  _______________      │
│  Contact: __________________________________________│
├─────────────────────────────────────────────────────┤
│  KIT DIAGRAM  (stage plot thumbnail)                │
├─────────────────────────────────────────────────────┤
│  DRUMS                                              │
│  ✓ 1× Pearl Masters Maple 22"×18" Kick — Jet Black │
│  ✓ 1× Pearl Masters Maple 14"×6.5" Snare           │
│  ✓ 1× Pearl Masters Maple 10" Tom                  │
│  ✓ 1× Pearl Masters Maple 12" Tom                  │
│  ✓ 1× Pearl Masters Maple 16" Floor Tom            │
├─────────────────────────────────────────────────────┤
│  CYMBALS                                            │
│  ✓ 1× Zildjian A 14" Hi-Hats                       │
│  ✓ 1× Zildjian A 20" Ride                          │
│  ✓ 2× Zildjian A 16" Crash                         │
├─────────────────────────────────────────────────────┤
│  HARDWARE                                           │
│  ✓ 1× DW 9000 Double Bass Drum Pedal               │
│  ✓ 1× DW 9300 Hi-Hat Stand                         │
│  ✓ 3× Pearl BC-930 Boom Stand                      │
│  ✓ 1× Roc-N-Soc Nitro Throne                       │
├─────────────────────────────────────────────────────┤
│  NOTES                                              │
│  [User's free-text notes here]                      │
├─────────────────────────────────────────────────────┤
│  Generated by KitPlanner.com | kitplanner.com/kit/  │
│  abc123 for the full interactive version            │
└─────────────────────────────────────────────────────┘
```

### Technical Implementation
- Use `@react-pdf/renderer` in a Next.js API route
- Route: `GET /api/export/pdf/[kit_id]`
- Returns `Content-Type: application/pdf`
- Also support: `GET /api/export/json/[kit_id]` for data integrations

---

## 7. Brand & Product Database — Seed Data

### Drums
- Pearl (Masters Maple, Session Studio, Export, Decade)
- DW (Collector's, Performance, Design)
- Tama (Starclassic, Superstar, Club Jam)
- Ludwig (Classic Maple, Breakbeats, Accent)
- Sonor (SQ2, AQ2, AQX)
- Yamaha (Recording Custom, Stage Custom, Tour Custom)
- Mapex (Armory, Saturn, Storm)
- Gretsch (USA Custom, Catalina, Brooklyn)
- Orange County Drum & Percussion
- Premier (Genista, Artist)
- Canopus (Neo Vintage, Yaiba)
- Truth Custom Drums
- Brady Drums

### Cymbals
- Zildjian (A, K, S, L80 Low Volume)
- Sabian (HHX, AAX, AA, B8X)
- Meinl (Byzance, Classics Custom, HCS)
- Paiste (2002, 900, Giant Beat)
- Istanbul Agop (Xist, Traditional)
- Bosphorus (Gold, Traditional, Master)
- Dream Cymbals (Bliss, Energy, Dark Matter)
- Agean Cymbals
- Ufip

### Hardware
- Pearl (Icon, 900 Series)
- DW (9000, 5000, 3000 series)
- Tama (Iron Cobra, Speed Cobra, Stage Master)
- Yamaha (FP9, FP7210A)
- Gibraltar (Road, 9600 series)
- Ludwig (Atlas Pro)
- Trick Drums (Pro1-V, Dominator)
- Axis (A, AL, AL-2)
- Roc-N-Soc (Nitro, Original)
- Ahead (Spinal G, Vision)

### Latin Percussion
- LP (Latin Percussion) — Congas, Bongos, Cowbells, Shakers
- Meinl Percussion — Congas, Djembes, Cajons, Shakers
- Toca Percussion — Congas, Djembes
- Remo — Djembes, Frame Drums
- Pearl (Cajon range)
- Gon Bops

---

## 8. Categories List

```
DRUMS
  - Kick Drum
  - Snare Drum
  - Tom (rack)
  - Tom (floor)
  - Side Snare

CYMBALS
  - Hi-Hat
  - Ride
  - Crash
  - Splash
  - China
  - Effect/Stack
  - Bell

HARDWARE
  - Bass Drum Pedal (single)
  - Bass Drum Pedal (double)
  - Hi-Hat Stand
  - Snare Stand
  - Boom Cymbal Stand
  - Straight Cymbal Stand
  - Tom Arm / Clamp
  - Bass Drum Hoop Clamp
  - Drum Throne
  - Drum Rug

ELECTRONICS
  - Drum Trigger
  - Electronic Pad
  - Drum Module
  - Click Track / IEM System

LATIN & AUXILIARY
  - Conga
  - Bongo
  - Djembe
  - Cajon
  - Cowbell
  - Tambourine
  - Shaker
  - Claves
  - Woodblock
  - Agogo Bells
```

---

## 9. User Accounts & Kit Saving

### Guest Users
- Can build a kit without logging in
- Kit is stored in `localStorage` during session
- Prompted to create an account to save permanently
- Can still share via URL (kit saved to DB with no user_id)

### Registered Users
- Full kit saving and management
- Dashboard showing all saved kits
- Public/private toggle per kit
- Edit, duplicate, delete kits

### Authentication
- Email + password
- Google OAuth
- Handled by Supabase Auth

---

## 10. Sharing

- Every kit gets a unique short slug (e.g. `abc123`) generated with `nanoid`
- Public URL format: `https://[domain]/kit/abc123`
- Share options:
  - Copy link button
  - WhatsApp share
  - Email share (opens mailto with link and kit summary)
- Shared view is read-only (with "Build your own" CTA)
- QR code generation (for printed stage plans)

---

## 11. Ad Placement Zones

```
┌─────────────────────────────────────────────────────────────────┐
│ HEADER AD BANNER (728×90 leaderboard) — sitewide               │
├──────────────┬──────────────────────────────┬───────────────────┤
│ LEFT SIDEBAR │                              │ RIGHT SIDEBAR     │
│ BRAND SPOT   │       CANVAS AREA            │ SKYSCRAPER AD     │
│ (logo card   │       (no ads here —         │ (160×600)         │
│  rotates)    │        clean UX)             │                   │
└──────────────┴──────────────────────────────┴───────────────────┘
│ FOOTER BANNER (728×90 leaderboard) — sitewide                  │
└─────────────────────────────────────────────────────────────────┘
```

- Category-targeted ads (e.g. Zildjian ad appears when user is browsing Cymbals)
- All ads served from our own system initially (no Google AdSense — keep it premium and relevant)
- Ad slots managed via the `ad_placements` database table

---

## 12. Build Phases

### Phase 1 — Foundation (Target: 2 weeks)
- [ ] Next.js 14 project setup with TypeScript and Tailwind
- [ ] Supabase project: schema creation and RLS policies
- [ ] Seed database with 3 drum brands, 2 cymbal brands, basic hardware
- [ ] Homepage (static, with CTA)
- [ ] Product browser (left panel) — browse, filter, search
- [ ] Basic kit list (right panel) — add/remove items, no canvas yet
- [ ] Supabase Auth — email login + Google OAuth

### Phase 2 — Canvas Builder (Target: 3 weeks)
- [ ] React-Konva stage plot canvas (centre panel)
- [ ] Drum/cymbal SVG icons for canvas
- [ ] Drag and drop items onto canvas
- [ ] Select item to highlight in right panel
- [ ] Auto-layout (sensible default positioning)
- [ ] Kit save to database
- [ ] Share URL generation

### Phase 3 — Export & Polish (Target: 2 weeks)
- [ ] PDF export with `@react-pdf/renderer`
- [ ] Export modal (drummer details form)
- [ ] QR code for share URL
- [ ] Mobile responsive layout (canvas collapses to list view on mobile)
- [ ] Shareable public kit view page
- [ ] Affiliate buy links

### Phase 4 — Content & Monetisation (Ongoing)
- [ ] Full brand/product database population
- [ ] Ad placement system
- [ ] Brand pages
- [ ] Community showcase / public kit gallery
- [ ] SEO optimisation (metadata, sitemaps)
- [ ] Analytics (Vercel Analytics or Plausible)

---

## 13. Claude Code Prompting Guide

Use these prompts in sequence when working through the build with Claude Code.

### Prompt 1 — Project Setup
```
Create a new Next.js 14 project using the App Router with TypeScript and Tailwind CSS.
Install and configure the following dependencies:
- @supabase/supabase-js and @supabase/auth-helpers-nextjs
- zustand
- react-konva and konva
- framer-motion
- react-hook-form and zod
- @react-pdf/renderer
- nanoid

Set up a sensible folder structure following Next.js App Router conventions,
with separate folders for: components, lib, hooks, types, and app (routes).
Create a types/index.ts file with TypeScript interfaces for: Brand, Category,
Product, Kit, and KitItem, based on the database schema in the project spec.
```

### Prompt 2 — Database Setup
```
Create the Supabase database schema from the project spec. Write a SQL migration
file that creates all tables with the correct column types, foreign keys, and
default values. Include Row Level Security (RLS) policies so that:
- All users can read brands, categories, and products
- Only authenticated users can create kits
- Users can only edit and delete their own kits
- Public kits (is_public = true) can be read by anyone
Also write a seed.sql file that inserts sample data for:
- 3 drum brands: Pearl, DW, Tama
- 2 cymbal brands: Zildjian, Sabian
- The full categories list from the spec
- At least 5 products per brand
```

### Prompt 3 — Product Browser
```
Build the left panel product browser component for the kit builder page.
It should include:
- Category tab bar (Drums | Cymbals | Hardware | Latin) using Tailwind
- Brand multi-select filter dropdown
- Text search input that filters by product name
- A responsive grid of ProductCard components, each showing:
  the product image, brand name, product name, and an "Add to Kit" button
- The panel should fetch products from Supabase, filtered by the active
  category and any selected brand filters
- Use Zustand to manage the kit state when items are added
```

### Prompt 4 — Kit Summary Panel
```
Build the right panel kit summary component. It should:
- Display all items currently in the kit (from Zustand store)
- Group items by category (Drums, Cymbals, Hardware, Latin)
- Each item shows: thumbnail, brand, product name, size selector (if applicable),
  finish selector (if applicable), a notes text input, quantity +/- controls,
  and a remove button
- Show a total MSRP estimate at the bottom with a disclaimer
- Show Thomann and Sweetwater affiliate link buttons per item
- Be fully scrollable with a sticky total footer
```

### Prompt 5 — Konva Canvas
```
Build the centre canvas component using react-konva. It should:
- Render a stage/rug area as a dark rectangle representing the drum riser
- Display kit items as draggable image nodes using overhead-view PNG icons
- Each icon should be labelled below with the item name
- Items can be dragged freely within the canvas bounds
- Clicking an item highlights it with a selection border and
  scrolls the right panel to that item
- Include zoom in/out buttons and a "Reset Layout" button that
  auto-positions items in a sensible standard drum kit arrangement
- Canvas state (positions) should be synced back to the Zustand store
```

### Prompt 6 — Save & Share
```
Implement kit save and share functionality:
- "Save" button saves the kit (title, all items, canvas positions) to Supabase
- If the user is not logged in, show a modal prompting them to sign in or
  continue as guest (guest kits saved without user_id)
- Generate a unique share_slug using nanoid when saving
- "Share" button copies the public URL (domain/kit/[share_slug]) to clipboard
  and shows a success toast notification
- Create a /kit/[share_slug] page that shows a read-only view of a shared kit
  with the full item list and a "Build your own kit" CTA button
```

### Prompt 7 — PDF Export
```
Build the PDF export feature using @react-pdf/renderer:
- Create an "Export PDF" button in the header that opens a modal
- The modal has a form with fields: Drummer Name, Artist/Band Name, 
  Event Name, Venue, Date, Contact Email, Contact Phone, Additional Notes
- On submit, call POST /api/export/pdf with the kit ID and form data
- Create the API route at /api/export/pdf/[kitId] that:
  - Fetches the kit and all items from Supabase
  - Renders a professional PDF using @react-pdf/renderer
  - The PDF layout should match the spec: header with branding and event details,
    a section per category (Drums, Cymbals, Hardware, Latin), each item as a
    checklist row with quantity, brand, name, size and finish,
    a notes section, and a footer with the share URL
  - Returns the PDF as a downloadable file
```

---

## 14. Suggested Project Name Ideas

- **KitPlanner** — clear, functional
- **StageKit** — professional feel
- **Drumplan** — simple and memorable
- **RiserKit** — references the drum riser, professional context
- **KitSheet** — references the backline spec sheet angle
- **DrumDesk** — creative

---

## 15. File & Folder Structure

```
/
├── app/
│   ├── layout.tsx                  # Root layout (header, footer, auth)
│   ├── page.tsx                    # Homepage
│   ├── builder/
│   │   └── page.tsx                # Main builder page
│   ├── kit/
│   │   └── [slug]/
│   │       └── page.tsx            # Public shared kit view
│   ├── brands/
│   │   ├── page.tsx                # All brands
│   │   └── [slug]/
│   │       └── page.tsx            # Individual brand page
│   ├── account/
│   │   ├── page.tsx                # User dashboard
│   │   └── kits/
│   │       └── [id]/
│   │           └── page.tsx        # Edit saved kit
│   └── api/
│       ├── kits/
│       │   └── route.ts
│       ├── products/
│       │   └── route.ts
│       └── export/
│           └── pdf/
│               └── [kitId]/
│                   └── route.ts
├── components/
│   ├── builder/
│   │   ├── ProductBrowser.tsx      # Left panel
│   │   ├── KitCanvas.tsx           # Centre Konva canvas
│   │   ├── KitSummary.tsx          # Right panel
│   │   ├── BuilderHeader.tsx       # Top bar with save/share/export
│   │   ├── ProductCard.tsx
│   │   ├── KitItem.tsx
│   │   └── ExportModal.tsx
│   ├── shared/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── BrandLogo.tsx
│   │   └── AdBanner.tsx
│   └── pdf/
│       └── BacklineSheet.tsx       # React-PDF document component
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Supabase browser client
│   │   └── server.ts               # Supabase server client
│   ├── pdf.ts                      # PDF generation utilities
│   └── share.ts                    # Share URL utilities
├── hooks/
│   ├── useKit.ts                   # Zustand kit state
│   └── useProducts.ts              # Product fetching hook
├── types/
│   └── index.ts                    # All TypeScript interfaces
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql
└── public/
    └── icons/
        └── drums/                  # SVG/PNG canvas icons
            ├── kick.png
            ├── snare.png
            ├── tom-rack.png
            ├── tom-floor.png
            ├── hihat.png
            ├── ride.png
            ├── crash.png
            └── ...
```

---

*End of specification. Reference this document for all architectural decisions, naming conventions, and feature scope throughout the build.*
