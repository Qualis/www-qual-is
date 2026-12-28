import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        "accent-1": "#FFFFFF",
        "accent-2": "#F8FAFC",
        "accent-3": "#0F172A",
        primary: "#1E40AF",
        "primary-dark": "#3B82F6",
        highlight: "#ffc300",
        "highlight-dark": "#ffd60a",
        topic: {
          engineer: "#034878",
          lead: "#026480",
          manage: "#114150",
          think: "#2874ab",
        },
      },
      animation: {
        "connect-dots": "connect-dots 0.9s ease-in-out",
      },
      keyframes: {
        "connect-dots": {
          from: { strokeDasharray: "1", strokeDashoffset: "1" },
          to: { strokeDasharray: "1", strokeDashoffset: "0" },
        },
      },
      spacing: {
        28: "7rem",
      },
      letterSpacing: {
        tighter: "-.04em",
      },
      fontSize: {
        "5xl": "2.5rem",
        "6xl": "2.75rem",
        "7xl": "4.5rem",
        "8xl": "6.25rem",
      },
      boxShadow: {
        sm: "0 5px 10px rgba(0, 0, 0, 0.12)",
        md: "0 8px 30px rgba(0, 0, 0, 0.12)",
      },
      typography: {
        DEFAULT: {
          css: {
            "code::before": { content: "none" },
            "code::after": { content: "none" },
          },
        },
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
    plugin(({ addVariant }) => {
      addVariant("paired", "@container picker (min-width: 18rem)");
      addVariant("roomy", "@container picker (min-width: 42rem)");
      addVariant("wide", "@container weeks (min-width: 44rem)");
      addVariant("unscripted", "@media (scripting: none)");
      addVariant(
        "hoverless",
        "@media screen and (hover: none), screen and (pointer: coarse)"
      );
    }),
  ],
};
export default config;
