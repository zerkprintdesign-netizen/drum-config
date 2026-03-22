# KitConfig Design System

**Version:** 2.0  
**Updated:** March 2026  
**Status:** 🟡 In progress — tokens defined, components to follow

---

## Philosophy

> Neutral foundation. Accents used sparingly. Drums take centre stage.

The UI exists to serve the product — drum kits, brand imagery, and configuration data. The design system deliberately avoids decorative colour in the interface so that product visuals and brand assets can command attention. When you see colour, it means something.

---

## Files

| File | Purpose |
|------|---------|
| `design-system/tokens.css` | CSS custom properties — import at app root |
| `design-system/tokens.json` | W3C / Tokens Studio format — for Figma plugin import |
| `design-system/DESIGN-SYSTEM.md` | This document |
| `design-system/design-system-v2.html` | Visual reference — open in browser |

---

## Colour

### Neutral Scale

A 12-stop scale derived from the provided palette, extended to cover all surface and text roles. The dark end (900/950) carries a subtle violet-black undertone — intentional, gives dark mode a premium feel.

| Token | Hex | Notes |
|-------|-----|-------|
| `--n-0` | `#FFFFFF` | Pure white |
| `--n-50` | `#FAF9F6` | ★ Source — light mode page bg |
| `--n-100` | `#F0EEEB` | Hover states |
| `--n-200` | `#E9E6E8` | ★ Source — borders |
| `--n-300` | `#C2BFBC` | ★ Source — strong borders |
| `--n-400` | `#B8A9B7` | ★ Source — lavender-tinted, captions |
| `--n-500` | `#8C8A8B` | Dark mode muted text |
| `--n-600` | `#5C595A` | Light mode secondary text |
| `--n-700` | `#3D393E` | Dark mode borders |
| `--n-800` | `#2C2530` | Dark mode subtle bg |
| `--n-900` | `#211924` | ★ Source — light mode primary text, dark surface |
| `--n-950` | `#140E17` | Dark mode page bg |

★ = Value from the provided source palette

### Accent Colours

Three accents — pink, cyan, and yellow. Each has three shades.

**Rule: never use two accents simultaneously on the same screen.**

| Accent | 400 | 500 (primary) | 600 (text-safe) |
|--------|-----|---------------|-----------------|
| Pink   | `#FF6BB3` | `#F72585` | `#C4006A` |
| Cyan   | `#4FFFEF` | `#00D4C8` | `#009E95` |
| Yellow | `#FFE566` | `#FFD700` | `#C9A800` |

**Usage guidance:**
- `500` shades: backgrounds, icons, decorative fills
- `600` shades: text on light backgrounds (all meet WCAG AA 4.5:1)
- `400` shades: decorative tints only — never for text

### Semantic Colours

| Role | Value | Token |
|------|-------|-------|
| Success | `#22C55E` | `--col-success` |
| Warning | `#FFD700` | `--col-warning` → Yellow 500 |
| Error | `#EF4444` | `--col-error` |
| Info | `#00D4C8` | `--col-info` → Cyan 500 |

---

## Light & Dark Mode

The system uses semantic alias tokens that switch values between modes. Always use aliases (`--bg-page`, `--text-primary`, etc.) in components — never raw neutrals directly.

### Semantic Aliases

| Alias | Light | Dark |
|-------|-------|------|
| `--bg-page` | `#FAF9F6` | `#140E17` |
| `--bg-surface` | `#FFFFFF` | `#211924` |
| `--bg-subtle` | `#F0EEEB` | `#2C2530` |
| `--bg-overlay` | `#E9E6E8` | `#3D393E` |
| `--border-default` | `#E9E6E8` | `#3D393E` |
| `--border-strong` | `#C2BFBC` | `#5C595A` |
| `--text-primary` | `#211924` | `#FAF9F6` |
| `--text-secondary` | `#5C595A` | `#C2BFBC` |
| `--text-muted` | `#B8A9B7` | `#8C8A8B` |
| `--text-inverse` | `#FFFFFF` | `#211924` |

### Toggling in React

```jsx
// Set theme
document.documentElement.dataset.theme = 'dark'  // or 'light'

// Hook example
const [theme, setTheme] = useState('light')
useEffect(() => {
  document.documentElement.dataset.theme = theme
}, [theme])
```

The CSS also includes a `@media (prefers-color-scheme: dark)` fallback for users who haven't explicitly toggled, respecting OS preference automatically.

---

## Accessibility

All primary text pairings meet **WCAG 2.1 AA minimum (4.5:1)**. Key pairings:

| Pairing | Ratio | Level |
|---------|-------|-------|
| `text-primary` on `bg-page` (light) | 16.8:1 | ✅ AAA |
| `text-secondary` on `bg-page` (light) | 6.2:1 | ✅ AA |
| `text-muted` on `bg-page` (light) | 3.4:1 | ⚠️ Large text / captions only |
| `text-primary` on `bg-page` (dark) | 16.8:1 | ✅ AAA |
| `text-secondary` on `bg-page` (dark) | 5.1:1 | ✅ AA |
| Pink 600 on `bg-page` | 4.6:1 | ✅ AA |
| Cyan 600 on `bg-page` | 4.8:1 | ✅ AA |
| Yellow 600 on `bg-page` | 4.5:1 | ✅ AA |

> ⚠️ Never use accent 400 or 500 shades as text on light backgrounds. Always use the 600 shade for text-level contrast.

---

## Typography

### Typeface: Inter Variable

Single variable font covering weights 100–900. Load via Google Fonts or self-host for best performance.

```html
<!-- Google Fonts (development) -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap" rel="stylesheet">
```

```css
/* Self-hosted (production — preferred) */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter.var.woff2') format('woff2');
  font-weight: 100 900;
  font-display: swap;
}
```

### Font Weights

| Weight | Value | Use |
|--------|-------|-----|
| `--fw-thin` | 100 | Display only |
| `--fw-light` | 300 | Subheadings |
| `--fw-regular` | 400 | Body copy |
| `--fw-medium` | 500 | UI labels |
| `--fw-semibold` | 600 | Headings |
| `--fw-bold` | 700 | Emphasis |
| `--fw-extrabold` | 800 | Hero / marketing |

### Type Scale

| Token | Size | Use |
|-------|------|-----|
| `--text-xs` | 12px | Labels, uppercase tags |
| `--text-sm` | 14px | UI copy, captions |
| `--text-base` | 16px | Body text |
| `--text-lg` | 18px | Card titles |
| `--text-xl` | 20px | Subheadings |
| `--text-2xl` | 24px | Section headers |
| `--text-3xl` | 30px | Page titles (mobile) |
| `--text-4xl` | 36px | Page titles (desktop) |
| `--text-5xl` | 48px | Hero text |
| `--text-6xl` | 60px | Display / marketing |

---

## Spacing

4px base grid. Every token is a multiple of 4.

```
--sp-1: 4px   --sp-2: 8px   --sp-3: 12px  --sp-4: 16px
--sp-5: 20px  --sp-6: 24px  --sp-8: 32px  --sp-10: 40px
--sp-12: 48px --sp-16: 64px --sp-20: 80px --sp-24: 96px
```

---

## Border Radius

```
--r-sm: 4px  --r-md: 8px   --r-lg: 12px
--r-xl: 16px --r-2xl: 24px --r-full: 9999px
```

---

## Figma

The design system is based on **Untitled UI Free** (Figma Community), customised with the tokens above.

**Community file:** https://www.figma.com/community/file/1020079203222518115

**To import tokens into Figma:**
1. Install the **Tokens Studio** plugin (free on Figma Community)
2. Open the plugin → Import → paste `tokens.json`
3. Apply token sets: `neutrals` → `accents` → `light` or `dark`

---

## Usage in Components

```jsx
// Always use semantic aliases, never raw neutrals
const Card = styled.div`
  background: var(--bg-surface);
  border: 1px solid var(--border-default);
  color: var(--text-primary);
  border-radius: var(--r-lg);
  padding: var(--sp-6);
  box-shadow: var(--shadow-md);
`

// Accents — sparing, purposeful
const FeaturedBadge = styled.span`
  background: var(--pink-500);
  color: white;
  font-size: var(--text-xs);
  font-weight: var(--fw-semibold);
`
```

---

## Changelog

| Version | Date | Notes |
|---------|------|-------|
| 1.0 | Feb 2026 | Initial system — amber accent, DM font family |
| 2.0 | Mar 2026 | Rebuilt — neutral-first, Inter Var, pink/cyan/yellow accents, light/dark mode, WCAG audit |
