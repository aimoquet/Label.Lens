/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Theme-aware tokens resolved from CSS variables (see src/index.css).
        canvas: "var(--ll-canvas)",
        surface: "var(--ll-surface)",
        raised: "var(--ll-raised)",
        chip: "var(--ll-chip)",
        ink: "var(--ll-ink)",
        inkSoft: "var(--ll-ink-soft)",
        line: "var(--ll-line)",
        // Static editorial palette.
        forest: { DEFAULT: "#263B32", deep: "#1C2C25", soft: "#46614F" },
        sage: "#E5E9DC",
        ivory: "#F5F0E7",
        terracotta: { DEFAULT: "#B66C54", deep: "#9E5741" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["'Playfair Display'", "Georgia", "serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(41, 40, 32, 0.05), 0 12px 32px -20px rgba(41, 40, 32, 0.28)",
        lift: "0 2px 4px rgba(41, 40, 32, 0.06), 0 24px 48px -24px rgba(41, 40, 32, 0.35)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        reveal: {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "60%": { opacity: "1", transform: "scale(1.015)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        sweep: {
          "0%": { top: "6%" },
          "50%": { top: "88%" },
          "100%": { top: "6%" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        fadeUp: "fadeUp .6s cubic-bezier(.22,.61,.36,1) both",
        reveal: "reveal .5s cubic-bezier(.22,.61,.36,1) both",
        sweep: "sweep 2.4s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};
