import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        roseBrand: {
          50: "#fdf2f8",
          100: "#fce7f3",
          500: "#f472b6",
          600: "#ec4899",
          700: "#db2777"
        }
      }
    }
  },
  plugins: []
};

export default config;
