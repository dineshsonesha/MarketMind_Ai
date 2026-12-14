import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#151719",
        surface: "#1c1f22",
        card: "#222529",
        elevated: "#292d31",
        primary: {
          DEFAULT: "#e9b957",
          hover: "#d4a543",
          muted: "rgba(233, 185, 87, 0.12)",
        },
        "text-primary": "#f5f5f5",
        "text-secondary": "#a7adb4",
        "text-muted": "#6b7280",
        positive: {
          DEFAULT: "#28b77a",
          muted: "rgba(40, 183, 122, 0.12)",
        },
        negative: {
          DEFAULT: "#e45b61",
          muted: "rgba(228, 91, 97, 0.12)",
        },
        warning: "#f59e0b",
        border: "#34383d",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
      boxShadow: {
        card: "0 2px 8px rgba(0,0,0,0.35)",
        md: "0 4px 12px rgba(0,0,0,0.4)",
        lg: "0 8px 24px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
