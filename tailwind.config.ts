import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1C2430",
          soft: "#2A3441",
          line: "#3A4555",
        },
        paper: {
          DEFAULT: "#FBF8F3",
          dim: "#F1ECE2",
          line: "#E4DCCC",
        },
        teal: {
          DEFAULT: "#2D6E6E",
          soft: "#E1EEEC",
          deep: "#1F4F4F",
        },
        amber: {
          DEFAULT: "#D9A554",
          soft: "#FAF1DE",
        },
        sage: {
          DEFAULT: "#6E9277",
          soft: "#E7EFE9",
        },
        clay: {
          DEFAULT: "#C16B5E",
          soft: "#F7E7E3",
        },
        muted: "#8B92A0",
      },
      fontFamily: {
        display: ["var(--font-newsreader)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        document: ["var(--font-source-serif)", "serif"],
        arabic: ["var(--font-naskh)", "serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 2px 0 rgb(28 36 48 / 0.06), 0 1px 12px -2px rgb(28 36 48 / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
