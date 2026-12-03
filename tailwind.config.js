/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        ink: "#0F172A",      // Deep architectural navy — primary text & dark surfaces
        glaze: { DEFAULT: "#0284C7", dark: "#0369A1", soft: "#E0F2FE" }, // engineering accent
        safety: { DEFAULT: "#D97706", dark: "#B45309", soft: "#FEF3C7" }, // revenue CTAs only
        canvas: "#F8FAFC",
        line: "#E2E8F0",
      },
      letterSpacing: { arch: "-0.02em" },
      keyframes: {
        "flash-field": { "0%": { boxShadow: "0 0 0 0 rgba(2,132,199,0)" }, "15%": { boxShadow: "0 0 0 4px rgba(2,132,199,.35)" }, "100%": { boxShadow: "0 0 0 0 rgba(2,132,199,0)" } },
        "rise": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        "flash-field": "flash-field 1.6s ease-out",
        rise: "rise .2s ease-out both",
      },
    },
  },
  plugins: [],
};
