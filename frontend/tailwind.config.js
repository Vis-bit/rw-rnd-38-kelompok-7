/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Montserrat", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        // BNCC palette: #0AB0DA (cyan), #0054A5 (blue), #EFF0F4 (light), #303031 (dark).
        // Built-in names used across the app are remapped to this palette so every
        // existing utility (bg-blue-600, text-slate-500, bg-indigo-50, ...) adopts it.

        // Primary blue -> #0054A5 and its lighter/darker variations.
        blue: {
          50: "#eaf2fb",
          100: "#cfe0f4",
          200: "#9fc0e8",
          300: "#6a9edb",
          400: "#357bc9",
          500: "#0f63b4",
          600: "#0054a5",
          700: "#004589",
          800: "#00386e",
          900: "#002a53",
        },

        // Cyan accent -> #0AB0DA and its lighter/darker variations.
        indigo: {
          50: "#e6f7fc",
          100: "#c3edf8",
          200: "#8fe0f1",
          300: "#52cde8",
          400: "#22bce1",
          500: "#0ab0da",
          600: "#0893b7",
          700: "#097590",
          800: "#0b5e74",
          900: "#0d4e60",
        },

        // Neutral ramp from #EFF0F4 (light) to #303031 (dark), lightly cyan-tinted.
        slate: {
          50: "#f6f7f9",
          100: "#eff0f4",
          200: "#e1e3ea",
          300: "#cccfd9",
          400: "#9fa3b0",
          500: "#74777f",
          600: "#565860",
          700: "#424348",
          800: "#303031",
          900: "#1f1f20",
        },
      },
    },
  },
  plugins: [],
};
