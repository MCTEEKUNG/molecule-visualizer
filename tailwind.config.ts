import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "rgba(15,23,42,0.8)",
          light: "rgba(255,255,255,0.04)",
        },
        accent: {
          DEFAULT: "#3b82f6",
          indigo: "#6366f1",
        },
      },
      borderRadius: {
        "2xl": "16px",
      },
      backdropBlur: {
        xl: "20px",
      },
      animation: {
        pulse: "pulse 1s infinite",
        "fade-in": "fadeIn 0.4s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
