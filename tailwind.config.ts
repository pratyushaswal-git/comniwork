import type { Config } from "tailwindcss";

const config: Config = {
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
        ink: {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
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
