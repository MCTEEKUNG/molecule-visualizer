# AI Molecule Visualizer

A Next.js 15 app for visualizing molecular geometry — interactive 3D models, Lewis structures, and VSEPR analysis.

Built with **Next.js 15 (App Router) · React 19 · TypeScript · TailwindCSS · Three.js**.

## Features

- **3D Viewer** — interactive Three.js rendering (Ball & Stick, Space Fill, Wireframe). Drag to rotate, scroll to zoom.
- **Lewis Structures** — SVG-rendered with lone pairs and bond orders.
- **VSEPR Engine** — geometry, bond angles, hybridization, electron domains, polarity.
- **8 molecules** built in: H₂O, CH₄, NH₃, CHCl₃, CO₂, Benzene, Ethanol, SO₂.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build

```bash
npm run build
npm start
```

## Deploy to Vercel

This app has **no environment variables and no backend** — it deploys with zero config.

### Option A — via GitHub (recommended)

1. Create a new repo on GitHub and push this project:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: AI Molecule Visualizer"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo>.git
   git push -u origin main
   ```
2. Go to https://vercel.com/new
3. Import your repo. Vercel auto-detects Next.js.
4. Click **Deploy**. Done.

### Option B — via Vercel CLI

```bash
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

## Project structure

```
src/
  app/
    layout.tsx          Root layout
    page.tsx            Main UI (client component, holds state)
    globals.css         Tailwind + scrollbar styles
  components/
    ThreeViewer.tsx     Three.js 3D renderer (dynamic, ssr:false)
    LewisStructure.tsx  SVG Lewis diagram
    VseprCard.tsx       VSEPR property grid
  lib/
    chemistry.ts        Types, molecule DB, VSEPR engine, atom data
```

## Adding molecules

Add an entry to `MOLECULE_DB` in `src/lib/chemistry.ts` with atom 3D coordinates
(in ångströms, central atom first), bonds as `[indexA, indexB, order]`, and a
VSEPR key like `"4-1"` (`electronDomains-lonePairs`).

## Notes

- The 3D viewer uses raw Three.js (not react-three-fiber) for a smaller bundle.
  Swap to `@react-three/fiber` if you prefer declarative scene graphs.
- Pinned to Next.js 15.5.19 (patched; avoids the 15.1.x CVE advisories).
