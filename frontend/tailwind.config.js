/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: { "2xl": "1200px" },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        ink: {
          DEFAULT: "#111114",
          soft: "#3a3a42",
          muted: "#6b6b76",
          faint: "#9a9aa4",
        },
        paper: {
          DEFAULT: "#fbfaf7",
          raised: "#ffffff",
          sunken: "#f3f1ec",
        },
        line: {
          DEFAULT: "#e7e4dd",
          strong: "#d6d2c9",
        },
        flame: {
          50: "#fff4ee",
          100: "#ffe4d5",
          200: "#ffc5a8",
          300: "#ff9e70",
          400: "#ff7a45",
          500: "#f45a1f",
          600: "#d94412",
          700: "#b33410",
        },
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
        "3xl": "28px",
      },
      boxShadow: {
        card: "0 1px 0 rgba(17,17,20,0.04), 0 1px 3px rgba(17,17,20,0.06)",
        lift: "0 1px 0 rgba(17,17,20,0.04), 0 12px 32px -12px rgba(17,17,20,0.18)",
        glow: "0 0 0 4px rgba(244,90,31,0.14)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "none" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(8px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) backwards",
        "fade-in": "fade-in 0.4s ease-out both",
        shimmer: "shimmer 2.2s linear infinite",
        "toast-in": "toast-in 0.25s cubic-bezier(0.2, 0.7, 0.2, 1) both",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
