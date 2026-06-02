import type { Metadata } from "next";
import { Sora, IBM_Plex_Mono, IBM_Plex_Sans_Thai } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";

const sora = Sora({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sora",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

// Thai-capable companion to IBM Plex Mono — keeps Thai text on-brand instead of
// falling back to a mismatched system font. Latin renders in Sora, Thai glyphs
// fall through to this.
const plexThai = IBM_Plex_Sans_Thai({
  subsets: ["thai"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VALENCE — Molecule Lab",
  description:
    "Compose a molecule from the periodic table. Bonds, electron counts, and VSEPR geometry resolve live in an interactive 3D visualizer.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${sora.variable} ${plexMono.variable} ${plexThai.variable}`}>
      <body className="antialiased">
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
