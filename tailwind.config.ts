import type { Config } from "tailwindcss";
// Edit brand colors here.
export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { royal: "#2754E0", navy: "#0B1B3F", fgreen: "#2E9E5B", forange: "#F28C28", fyellow: "#F5C518" } } },
  plugins: [],
} satisfies Config;
