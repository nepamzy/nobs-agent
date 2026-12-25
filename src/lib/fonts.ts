import localFont from "next/font/local";

// Self-hosted, so a build never has to download anything from Google.
// Files and licences are in src/fonts.

// Headlines only. Drawn by a Nigerian type designer (Ojuju).
export const ojuju = localFont({
  src: "../fonts/ojuju-800.woff2",
  weight: "800",
  variable: "--font-ojuju",
  display: "swap",
});

// Everything you read or tap. Has ₦ and the Yoruba and Igbo dotted letters.
export const commissioner = localFont({
  src: "../fonts/commissioner.woff2",
  weight: "400 800",
  variable: "--font-commissioner",
  display: "swap",
});

// The biro in the record book, nowhere else.
export const reenie = localFont({
  src: "../fonts/reenie-beanie.woff2",
  weight: "400",
  variable: "--font-reenie",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});
