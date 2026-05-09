import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "#fff8f6",
        "surface-soft": "#f6ebe8",
        primary: "#900e05",
        "primary-deep": "#680200",
        secondary: "#944a00",
        "surface-ink": "#201a19",
        "surface-muted": "#5b403d",
        outline: "#906f6b",
        "outline-soft": "#e4beb9",
      },
      boxShadow: {
        glow: "0 20px 45px rgba(144, 14, 5, 0.14)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
