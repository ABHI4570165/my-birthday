import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        script: ['"Great Vibes"', "cursive"],
        kannada: ['"Noto Serif Kannada"', '"Cormorant Garamond"', "serif"],
      },
      colors: {
        ink: "#140b10",
        blush: "#f4c9cf",
        gold: { DEFAULT: "#e6c27a", light: "#f8e6bf" },
        cream: "#fdf5ec",
      },
    },
  },
  plugins: [],
} satisfies Config;
