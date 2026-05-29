import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        indigo: {
          950: "#0F0D2E",
          900: "#16133B",
          850: "#1E1B4B",
          800: "#2A2660",
          700: "#3730A3",
          600: "#4F46E5",
          500: "#6366F1",
        },
        // Card/raised surface — white in light, dark slate in dark.
        surface: "rgb(var(--surface) / <alpha-value>)",
        // Neutral ramp is CSS-var backed so it can invert in dark mode:
        // low indices = light surfaces, high indices = strong text.
        ink: {
          50: "rgb(var(--ink-50) / <alpha-value>)",
          100: "rgb(var(--ink-100) / <alpha-value>)",
          200: "rgb(var(--ink-200) / <alpha-value>)",
          300: "rgb(var(--ink-300) / <alpha-value>)",
          400: "rgb(var(--ink-400) / <alpha-value>)",
          500: "rgb(var(--ink-500) / <alpha-value>)",
          600: "rgb(var(--ink-600) / <alpha-value>)",
          700: "rgb(var(--ink-700) / <alpha-value>)",
          800: "rgb(var(--ink-800) / <alpha-value>)",
          900: "rgb(var(--ink-900) / <alpha-value>)",
        },
        emerald: { 500: "#10B981", 600: "#059669", 100: "#D1FAE5" },
        amber: { 500: "#F59E0B", 100: "#FEF3C7" },
        rose: { 500: "#F43F5E", 100: "#FFE4E6" },
        violet: { 500: "#8B5CF6" },
        blue: { 500: "#3B82F6", 100: "#DBEAFE" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15,23,42,.04), 0 1px 3px rgba(15,23,42,.06)",
        cardHover:
          "0 4px 6px rgba(15,23,42,.05), 0 10px 20px rgba(15,23,42,.08)",
        panel: "0 8px 24px rgba(15,23,42,.10), 0 2px 6px rgba(15,23,42,.06)",
        modal: "0 24px 48px rgba(15,23,42,.20), 0 8px 16px rgba(15,23,42,.10)",
        softUp: "0 -2px 8px rgba(15,23,42,.04)",
      },
    },
  },
  plugins: [],
};
export default config;
