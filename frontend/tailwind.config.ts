import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#090b0a",
        panel: "#111512",
        line: "#242b26",
        lime: "#c7f36b",
        muted: "#929b93",
      },
      boxShadow: {
        glow: "0 0 40px rgba(199, 243, 107, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
