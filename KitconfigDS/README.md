# KitConfig

A free-to-use drum kit configurator for exploring and building drum kits from brands including DW and Yamaha. Covers shell materials, hardware, and finish options with educational wood resonance content.

**Monetisation:** Advertising + affiliate marketing  
**Stack:** React / JSX · JSON data · CSS custom properties

---

## Project Structure

```
kitconfig/
├── src/
│   ├── components/          # React JSX configurator components
│   │   ├── DWConfigurator.jsx
│   │   ├── YamahaConfigurator.jsx
│   │   └── DatabaseBrowser.jsx
│   └── data/                # JSON databases per brand
│       ├── dw-database.json
│       ├── yamaha-database.json
│       └── asset-manifest.json
├── design-system/           # ← Design tokens & visual language
│   ├── tokens.css           # CSS custom properties (import at app root)
│   ├── tokens.json          # W3C / Tokens Studio format (Figma import)
│   ├── DESIGN-SYSTEM.md     # Full design system documentation
│   └── design-system-v2.html  # Visual reference — open in browser
└── docs/
    ├── README.md            # This file
    ├── configurator-spec.md # Component & feature specification
    └── blender-export.md    # 3D asset export guide
```

---

## Design System

The project uses a **neutral-first design system** (v2.0). The UI deliberately steps back so that drum imagery and brand content take centre stage.

**Quick reference:**
- Typeface: **Inter Variable** (weights 100–900, single file)
- Colours: Neutral grey scale + three accent colours (pink, cyan, yellow)
- Accents are used sparingly — never two simultaneously
- Full light and dark mode support via CSS semantic aliases
- All primary text pairings meet **WCAG AA** minimum

📄 Full documentation → [`design-system/DESIGN-SYSTEM.md`](./design-system/DESIGN-SYSTEM.md)  
🎨 Visual reference → [`design-system/design-system-v2.html`](./design-system/design-system-v2.html)  
🔧 CSS tokens → [`design-system/tokens.css`](./design-system/tokens.css)  
📦 JSON tokens (Figma) → [`design-system/tokens.json`](./design-system/tokens.json)

### Using Tokens in Components

```jsx
// Import once at app root (e.g. index.js or App.jsx)
import './design-system/tokens.css'

// Use semantic aliases in all components
<div style={{
  background: 'var(--bg-surface)',
  color: 'var(--text-primary)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--r-lg)',
  padding: 'var(--sp-6)'
}} />
```

### Light / Dark Mode Toggle

```jsx
// Toggle theme on <html> element
document.documentElement.dataset.theme = 'dark' // or 'light'
```

---

## Figma Design System

Based on **Untitled UI Free** (Figma Community), customised with project tokens.

- **Community file:** https://www.figma.com/community/file/1020079203222518115
- **Token import:** Use Tokens Studio plugin → import `design-system/tokens.json`

---

## Educational Content

The configurator includes a wood resonance guide covering 7 shell materials:

| Wood | Character | Best for |
|------|-----------|----------|
| Maple | Balanced, warm | All-round, studio |
| Birch | Bright, punchy | Studio, recording |
| Beech | Maple + Birch blend | Versatile |
| Oak | High projection | Live performance |
| Mahogany | Warm, heavy bass | Vintage, jazz |
| Poplar | Budget-friendly warmth | Practice, entry-level |
| Basswood | Neutral, affordable | Beginner kits |

📄 Visual guide → `docs/wood-resonance-guide.html`

---

## Promotional Strategy

Three-phase outreach plan targeting drum influencers, educators, and podcasters.  
Key targets include Mike Johnston (Mikeslessons.com) and Harry Younger (YouTube).

📄 Full plan → *(to be documented)*

---

## Changelog

| Version | Date | Notes |
|---------|------|-------|
| — | Feb 2026 | Initial configurator components (DW, Yamaha) |
| — | Feb 2026 | Wood resonance guide created |
| — | Feb 2026 | Files consolidated into Claude Code project folder |
| DS 1.0 | Feb 2026 | Design system created — amber palette, DM fonts |
| DS 2.0 | Mar 2026 | Design system rebuilt — neutral-first, Inter Var, light/dark mode |
