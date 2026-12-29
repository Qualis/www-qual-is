import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const palette = {
  white: "#FFFFFF",
  lightGrey: "#F9FAFB",
  darkGrey: "#121931",
  lightBlue: "#E0F0FF",
  secondaryBlue: "#2C94EE",
  mainBlue: "#1D3FC4",
  darkBlue: "#060D26",
  yellow: "#FFCC1A",
  orange: "#F56A1D",
};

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
        "accent-1": palette.white,
        "accent-2": palette.lightBlue,
        "accent-3": palette.darkBlue,
        quiet: palette.lightGrey,
        "quiet-dark": palette.darkGrey,
        primary: palette.mainBlue,
        "primary-dark": palette.secondaryBlue,
        highlight: palette.yellow,
        "highlight-dark": palette.yellow,
        emphasis: palette.orange,
        topic: {
          engineer: palette.mainBlue,
          lead: palette.secondaryBlue,
          manage: palette.lightBlue,
          think: palette.orange,
        },
      },
      animation: {
        "connect-dots": "connect-dots 0.9s ease-in-out",
        "draw-trail": "connect-dots 0.25s ease-out",
        "fade-trail": "fade-trail 3.2s linear forwards",
        "reach-dot": "reach-dot 0.25s ease-out 0.42s backwards",
      },
      keyframes: {
        "connect-dots": {
          from: { strokeDasharray: "1", strokeDashoffset: "1" },
          to: { strokeDasharray: "1", strokeDashoffset: "0" },
        },
        "fade-trail": {
          "0%, 50%": { opacity: "0.85" },
          "100%": { opacity: "0" },
        },
        "reach-dot": { from: { transform: "scale(0)" } },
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
            "--tw-prose-body": palette.darkBlue,
            "--tw-prose-headings": palette.darkBlue,
            "--tw-prose-lead": palette.darkBlue,
            "--tw-prose-links": palette.mainBlue,
            "--tw-prose-bold": palette.darkBlue,
            "--tw-prose-counters": palette.mainBlue,
            "--tw-prose-bullets": palette.secondaryBlue,
            "--tw-prose-hr": palette.lightBlue,
            "--tw-prose-quotes": palette.darkBlue,
            "--tw-prose-quote-borders": palette.orange,
            "--tw-prose-captions": palette.darkBlue,
            "--tw-prose-code": palette.darkBlue,
            "--tw-prose-pre-code": palette.lightBlue,
            "--tw-prose-pre-bg": palette.darkBlue,
            "--tw-prose-th-borders": palette.secondaryBlue,
            "--tw-prose-td-borders": palette.lightBlue,
            "--tw-prose-invert-body": palette.white,
            "--tw-prose-invert-headings": palette.white,
            "--tw-prose-invert-lead": palette.white,
            "--tw-prose-invert-links": palette.secondaryBlue,
            "--tw-prose-invert-bold": palette.white,
            "--tw-prose-invert-counters": palette.secondaryBlue,
            "--tw-prose-invert-bullets": palette.secondaryBlue,
            "--tw-prose-invert-hr": palette.mainBlue,
            "--tw-prose-invert-quotes": palette.white,
            "--tw-prose-invert-quote-borders": palette.orange,
            "--tw-prose-invert-captions": palette.lightBlue,
            "--tw-prose-invert-code": palette.white,
            "--tw-prose-invert-pre-code": palette.lightBlue,
            "--tw-prose-invert-pre-bg": "rgb(224 240 255 / 0.08)",
            "--tw-prose-invert-th-borders": palette.secondaryBlue,
            "--tw-prose-invert-td-borders": palette.mainBlue,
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
