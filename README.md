# VALENCE — Molecule Lab

Compose a molecule by clicking elements on an interactive periodic table. The app
auto-infers the bonds, counts the electrons, derives the VSEPR geometry, and renders
the result live in a 3D visualizer.

Built with **Bun · Next.js 15 (App Router) · React 19 · TypeScript · TailwindCSS · Three.js**.

## Features

- **Periodic-table builder** — click any of the 118 elements to add atoms; the molecule
  rebuilds and re-simulates automatically.
- **Bond inference** — a single-central-atom Lewis/octet engine picks the central atom,
  assigns bond orders, and counts lone pairs (covers H₂O, CH₄, NH₃, CO₂, SO₂, SF₆, PCl₅,
  XeF₄, and the rest of the intro-chemistry VSEPR curriculum).
- **Electron budget** — live total electrons (Σ atomic number) and valence electrons.
- **VSEPR engine** — geometry, bond angles, hybridization, electron domains, polarity.
- **3D viewer** — interactive Three.js (Ball & Stick, Space-fill, Wireframe). Drag to
  rotate, scroll to zoom. Coordinates are generated from the predicted geometry.
- **Lewis structures** — SVG-rendered with lone pairs and bond orders.
- **Graceful degradation** — combinations that can't form a sensible single-central
  molecule (e.g. 3× Na) render the atoms unbonded with a clear warning instead of breaking.
- **Examples** — one-click presets (H₂O, CH₄, NH₃, CHCl₃, CO₂, Benzene, Ethanol, SO₂).

## Run locally

```bash
bun install
bun run dev
```

Open http://localhost:3000

## Build

```bash
bun run build
bun run start
```

> Bun is used as the package manager and task runner. Next.js keeps its own bundler and
> dev server — Bun simply installs dependencies and runs the scripts.

## Deploy to Vercel

This app has **no environment variables and no backend** — it deploys with zero config.
Vercel auto-detects Next.js; it will use Bun automatically when it sees `bun.lock`.

```bash
npm i -g vercel
vercel          # preview deploy
vercel --prod   # production deploy
```

## Project structure

```
src/
  app/
    layout.tsx          Root layout + fonts (Sora, IBM Plex Mono)
    page.tsx            Main UI — builder state, layout, panels
    globals.css         Design tokens (lab-instrument theme) + Tailwind
  components/
    PeriodicTable.tsx   Interactive 118-element grid (the "keyboard")
    SelectionTray.tsx   Selected-atom chips with +/- steppers
    ThreeViewer.tsx     Three.js 3D renderer (dynamic, ssr:false)
    LewisStructure.tsx  SVG Lewis diagram
    VseprCard.tsx       VSEPR property grid
  lib/
    periodic-table.ts   Auto-generated 118-element dataset
    builder.ts          buildMolecule(): central-atom Lewis/VSEPR + 3D coordinates
    chemistry.ts        Types, VSEPR table, example molecule DB
    element-ui.ts        Category colors + legend for the periodic tiles
scripts/
  gen-periodic.ts       One-shot dataset generator (excluded from the build)
```

## How the builder works

`buildMolecule(selection)` in `src/lib/builder.ts`:

1. Picks the **central atom** — lowest electronegativity among non-H, non-halogen atoms
   (H and halogens are forced terminal).
2. Runs a **Lewis/octet pass** to assign bond orders and derive central lone pairs.
3. Looks up the geometry in `VSEPR_DATA` (`chemistry.ts`) via the `domains-lonePairs` key.
4. Generates **3D coordinates** by placing terminals along the canonical VSEPR direction
   vectors, with lone pairs occupying the chemically correct sites.

It's a single-central-atom model — intentionally scoped to the reliable VSEPR curriculum
rather than attempting arbitrary organic chains/rings.

## Regenerating the periodic-table dataset

```bash
bun scripts/gen-periodic.ts
```

Sources: Bowserinator/Periodic-Table-JSON (layout, group/period, valence, CPK color,
electronegativity) + andrejewski/periodic-table (covalent radius).
