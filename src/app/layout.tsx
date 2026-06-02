import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Molecule Visualizer",
  description: "Visualize molecular geometry, Lewis structures, VSEPR shapes, and 3D models",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">{children}</body>
    </html>
  );
}
