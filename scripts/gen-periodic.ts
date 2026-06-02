// One-shot generator: builds src/lib/periodic-table.ts from public datasets.
// Run: bun scripts/gen-periodic.ts   (then this file is deleted)

const BOWSER =
  "https://raw.githubusercontent.com/Bowserinator/Periodic-Table-JSON/master/PeriodicTableJSON.json";
const ANDR =
  "https://raw.githubusercontent.com/andrejewski/periodic-table/master/data.json";

const bow = (await (await fetch(BOWSER)).json()).elements as any[];
const andr = (await (await fetch(ANDR)).json()) as any[];
const andrBySym = new Map(andr.map((e) => [e.symbol, e]));

interface El {
  z: number;
  symbol: string;
  name: string;
  mass: number;
  group: number | null;
  period: number;
  valence: number;
  electronegativity: number | null;
  color: string;
  covalentRadius: number;
  category: string;
  gridRow: number;
  gridCol: number;
}

function gridPos(z: number, group: number | null, period: number) {
  // Lanthanides 57-71 -> dedicated row; Actinides 89-103 -> row below it.
  if (z >= 57 && z <= 71) return { gridRow: 9, gridCol: z - 57 + 3 };
  if (z >= 89 && z <= 103) return { gridRow: 10, gridCol: z - 89 + 3 };
  return { gridRow: period, gridCol: group ?? 3 };
}

const elements: El[] = [];
for (const b of bow) {
  const z: number = b.number;
  if (!z || z < 1 || z > 118) continue;
  const a = andrBySym.get(b.symbol);
  const shells: number[] = b.shells ?? [];
  const valence = shells.length ? shells[shells.length - 1] : 0;
  const cpk: string | null = b["cpk-hex"] ?? a?.cpkHexColor ?? null;
  const radiusPm: number | null = a?.atomicRadius ?? null;
  const { gridRow, gridCol } = gridPos(z, b.group, b.period);
  elements.push({
    z,
    symbol: b.symbol,
    name: b.name,
    mass: typeof b.atomic_mass === "number" ? +b.atomic_mass.toFixed(4) : 0,
    group: b.group ?? null,
    period: b.period,
    valence,
    electronegativity:
      typeof b.electronegativity_pauling === "number"
        ? b.electronegativity_pauling
        : null,
    color: "#" + (cpk ?? "cccccc").toLowerCase(),
    covalentRadius: radiusPm ? +(radiusPm / 100).toFixed(2) : 0.8,
    category: (b.category ?? "unknown").replace(/,.*$/, "").trim(),
    gridRow,
    gridCol,
  });
}
elements.sort((x, y) => x.z - y.z);

const header = `// AUTO-GENERATED periodic-table dataset (118 elements).
// Sources: Bowserinator/Periodic-Table-JSON (layout, group/period, valence, CPK color,
// electronegativity) + andrejewski/periodic-table (covalent radius, in pm -> A).
// Do not edit by hand; regenerate with scripts/gen-periodic.ts if needed.

export interface Element {
  z: number;                       // atomic number
  symbol: string;
  name: string;
  mass: number;                    // atomic mass (u)
  group: number | null;            // IUPAC group 1-18 (null for f-block)
  period: number;
  valence: number;                 // outer-shell (valence) electrons
  electronegativity: number | null;// Pauling
  color: string;                   // CPK hex color
  covalentRadius: number;          // angstrom
  category: string;                // e.g. "alkali metal", "noble gas"
  gridRow: number;                 // CSS grid row for periodic layout
  gridCol: number;                 // CSS grid column (1-18)
}
`;

const body = `
export const ELEMENTS: Element[] = ${JSON.stringify(elements, null, 2)};

export const ELEMENT_BY_SYMBOL: Record<string, Element> = Object.fromEntries(
  ELEMENTS.map((e) => [e.symbol, e]),
);

export function getElement(symbol: string): Element | undefined {
  return ELEMENT_BY_SYMBOL[symbol];
}

export function elementColor(symbol: string): string {
  return ELEMENT_BY_SYMBOL[symbol]?.color ?? "#cccccc";
}

export function covalentRadius(symbol: string): number {
  return ELEMENT_BY_SYMBOL[symbol]?.covalentRadius ?? 0.8;
}
`;

await Bun.write("src/lib/periodic-table.ts", header + body);
console.log("Wrote src/lib/periodic-table.ts with", elements.length, "elements");
console.log("Sample:", JSON.stringify(elements.find((e) => e.symbol === "C")));
