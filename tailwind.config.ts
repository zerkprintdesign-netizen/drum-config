import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Dark mode handled via [data-theme="dark"] CSS custom properties — not Tailwind classes.
  theme: {
    extend: {
      colors: {
        // ── Surfaces — map to DS semantic aliases ────────────────────────────
        surface: {
          0: "var(--bg-page)",      // Page background
          1: "var(--bg-surface)",   // Cards, panels
          2: "var(--bg-subtle)",    // Hover states, inputs
          3: "var(--bg-overlay)",   // Selected, active
        },

        // ── Gold → Yellow (closest DS analog to amber) ───────────────────────
        gold: {
          DEFAULT: "var(--yellow-600)", // Text-safe (#C9A800, 4.5:1 on bg-page)
          light:   "var(--yellow-500)", // Backgrounds, icons (#FFD700)
          dim:     "var(--yellow-400)", // Decorative tints (#FFE566)
        },

        // ── Full accent palette ──────────────────────────────────────────────
        pink: {
          DEFAULT: "var(--pink-500)",
          light:   "var(--pink-400)",
          text:    "var(--pink-600)",
        },
        cyan: {
          DEFAULT: "var(--cyan-500)",
          light:   "var(--cyan-400)",
          text:    "var(--cyan-600)",
        },
        yellow: {
          DEFAULT: "var(--yellow-500)",
          light:   "var(--yellow-400)",
          text:    "var(--yellow-600)",
        },

        // ── Text ─────────────────────────────────────────────────────────────
        text: {
          primary:   "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted:     "var(--text-muted)",
          inverse:   "var(--text-inverse)",
        },

        // ── Status ───────────────────────────────────────────────────────────
        tier: {
          entry:  "#4a7c59",
          mid:    "#4a6b8a",
          pro:    "#8a6b2a",
          custom: "#7a3a4a",
        },
      },

      // ── Border defaults — plain `border` uses the DS token ───────────────
      borderColor: {
        DEFAULT: "var(--border-default)",
        strong:  "var(--border-strong)",
      },

      // ── Border radius ─────────────────────────────────────────────────────
      borderRadius: {
        sm:      "var(--r-sm)",
        DEFAULT: "var(--r-md)",
        lg:      "var(--r-lg)",
        xl:      "var(--r-xl)",
        "2xl":   "var(--r-2xl)",
        full:    "var(--r-full)",
      },

      // ── Shadows ───────────────────────────────────────────────────────────
      boxShadow: {
        sm:      "var(--shadow-sm)",
        DEFAULT: "var(--shadow-md)",
        lg:      "var(--shadow-lg)",
        xl:      "var(--shadow-xl)",
      },

      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
