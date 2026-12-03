/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: { extend: {
    fontFamily: { sans: ["DM Sans", "sans-serif"], display: ["Space Grotesk", "sans-serif"] },
    colors: { background: "#090b10", foreground: "#f4f2ee", card: "#11151e", muted: "#8c93a3", line: "#242a36", violet: "#a78bfa", mint: "#9ce6c3" },
    boxShadow: { glow: "0 0 60px rgba(167,139,250,.12)" },
    animation: { marquee: "marquee 42s linear infinite", float: "float 7s ease-in-out infinite" },
    keyframes: { marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } }, float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } } }
  } },
  plugins: []
};