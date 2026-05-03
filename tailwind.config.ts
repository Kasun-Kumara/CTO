import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#05070B",
        panel: "#0B1020",
        line: "rgba(255,255,255,0.08)",
        accent: "#7DD3FC",
        success: "#34D399",
        warning: "#FBBF24"
      },
      boxShadow: {
        glow: "0 20px 60px rgba(0, 0, 0, 0.45)",
        soft: "0 10px 30px rgba(15, 23, 42, 0.35)"
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
