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
        canvas: "#FAF9F6",
        charcoal: "#18181B",
        lime: {
          brand: "#A3E635",
          DEFAULT: "#A3E635"
        },
        violet: {
          brand: "#8B5CF6",
          DEFAULT: "#8B5CF6"
        },
        amber: {
          brand: "#F59E0B",
          DEFAULT: "#F59E0B"
        }
      },
      fontFamily: {
        heading: ["'Plus Jakarta Sans'", "sans-serif"],
        body: ["Inter", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        bento: "4px 4px 0px #18181B",
        "bento-hover": "6px 6px 0px #18181B",
        "bento-sm": "2px 2px 0px #18181B",
        "bento-lg": "8px 8px 0px #18181B",
      },
      borderRadius: {
        "2xl": "16px",
      }
    },
  },
  plugins: [],
};
export default config;
