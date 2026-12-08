import { Newsreader, Inter } from "next/font/google";

// Shared by both root layouts (SiteShell) and the 404 page.
// Titles: Newsreader (Production Type), since 2026-12-08 (it replaced Lora). A variable font with optical sizes,
// so the browser picks the cut for each size: the headline cut for the name and the page titles, a sturdier one
// for small headings. Named once in globals.css (`--font-serif`), so every `font-serif` uses it.
// Body text and the interface stay in Inter.
export const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  axes: ["opsz"],
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});
