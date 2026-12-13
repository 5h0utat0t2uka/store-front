// app/fonts.ts
import localFont from "next/font/local";

export const genInterface = localFont({
  src: [
    { path: "./fonts/GenInterfaceJP-400-jis.woff2", weight: "400", style: "normal" },
    { path: "./fonts/GenInterfaceJP-600-jis.woff2", weight: "600", style: "normal" },
  ],
  display: "swap",
  variable: "--font-gen-interface",
  fallback: ["sans-serif"],
});
