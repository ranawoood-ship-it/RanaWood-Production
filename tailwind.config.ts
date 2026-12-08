import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0B0B0B",
        charcoal: "#171717",
        gold: {
          DEFAULT: "#C9A44C",
          royal: "#C9A44C",
          champagne: "#E8D6A3",
          muted: "#8C6F2E",
        },
        ivory: "#F5F2EA",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "gold-glow": "0 0 36px rgba(201, 164, 76, 0.22)",
        "gold-sm": "0 0 18px rgba(201, 164, 76, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
