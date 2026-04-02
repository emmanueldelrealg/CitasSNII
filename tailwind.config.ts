import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#f4efe6",
        card: "#faf6f0",
        ink: "#0d1117",
        accent: "#c8401a",
        gold: "#b5892a",
        muted: "#7a7265",
        border: "#d8d0c4",
        "type-a": "#1a6b3c",
        "type-a-bg": "#edf6f1",
        "type-b": "#1a508a",
        "type-b-bg": "#eef3fb",
        "type-c": "#8b2252",
        "type-c-bg": "#faedf4",
      },
      fontFamily: {
        serif: ["Georgia", "\"Playfair Display\"", "serif"],
        sans: ["\"DM Sans\"", "system-ui", "sans-serif"],
        mono: ["\"DM Mono\"", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
