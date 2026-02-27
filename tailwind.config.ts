import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // Brand palette — dark/moody drum aesthetic
        surface: {
          0: "#0a0a0a",
          1: "#111111",
          2: "#1a1a1a",
          3: "#222222",
        },
        border: "#2a2a2a",
        gold: {
          DEFAULT: "#c9922a",
          dim: "#8a6318",
          light: "#e0b060",
        },
        text: {
          primary: "#e8e0d4",
          secondary: "#8a8078",
          muted: "#4a4540",
        },
        tier: {
          entry: "#4a7c59",
          mid: "#4a6b8a",
          pro: "#8a6b2a",
          custom: "#7a3a4a",
        },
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
