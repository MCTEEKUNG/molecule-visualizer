// Central-atom VSEPR molecule builder.
// Given a bag of atoms (selection), pick a central atom, run a simple Lewis/octet
// pass to get bond orders + central lone pairs, look up the geometry in VSEPR_DATA,
// and generate 3D coordinates. Degrades gracefully (warning, atoms unbonded) when the
// combination can't form a sensible single-central molecule.

import {
  VSEPR_DATA,
  type Atom,
  type Bond,
  type Molecule,
} from "@/lib/chemistry";
import {
  getElement,
  covalentRadius,
  type Element,
} from "@/lib/periodic-table";

export interface Selection {
  symbol: string;
  count: number;
}

export interface BuildWarning {
  key: string;
  vars?: Record<string, string | number>;
}

export interface BuiltMolecule extends Molecule {
  totalElectrons: number;
  valenceElectrons: number;
  domains: number;
  lonePairs: number;
  warning?: BuildWarning;
}

const HALOGENS = new Set(["F", "Cl", "Br", "I", "At"]);
// Central atoms that are happy with fewer than 8 electrons (no forced octet).
const OCTET_EXCEPTIONS = new Set(["H", "Be", "B"]);
// Shapes whose dipoles cancel when all terminal atoms are identical.
const SYMMETRIC_SHAPES = new Set([
  "Linear",
  "Trigonal Planar",
  "Tetrahedral",
  "Trigonal Bipyramidal",
  "Octahedral",
  "Square Planar",
]);

const SUBS: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
  "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
};
const sub = (n: number) =>
  n <= 1 ? "" : String(n).split("").map((d) => SUBS[d]).join("");

// ─── Helpers ──────────────────────────────────────────────────────────────────
function expand(selection: Selection[]): string[] {
  const out: string[] = [];
  for (const { symbol, count } of selection) {
    for (let i = 0; i < Math.max(0, Math.floor(count)); i++) out.push(symbol);
  }
  return out;
}

function hillFormula(symbols: string[]): string {
  const counts: Record<string, number> = {};
  for (const s of symbols) counts[s] = (counts[s] ?? 0) + 1;
  const keys = Object.keys(counts);
  let order: string[];
  if (counts["C"]) {
    order = ["C", ...(counts["H"] ? ["H"] : []), ...keys.filter((k) => k !== "C" && k !== "H").sort()];
  } else {
    order = keys.sort();
  }
  return order.map((k) => k + sub(counts[k])).join("");
}

function totalMass(symbols: string[]): number {
  return symbols.reduce((s, sym) => s + (getElement(sym)?.mass ?? 0), 0);
}

function normalize(v: [number, number, number]): [number, number, number] {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

// Direction vectors per steric number. Ordered so that bonds fill from the front
// and lone pairs occupy the (chemically correct) trailing positions.
function directionSet(sn: number): [number, number, number][] {
  switch (sn) {
    case 1:
      return [[1, 0, 0]];
    case 2:
      return [[1, 0, 0], [-1, 0, 0]];
    case 3:
      return [[1, 0, 0], [-0.5, 0.866, 0], [-0.5, -0.866, 0]];
    case 4: {
      const t: [number, number, number][] = [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]];
      return t.map(normalize);
    }
    case 5: // trigonal bipyramidal: axial first, equatorial last (lone pairs go equatorial)
      return [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-0.5, 0.866, 0], [-0.5, -0.866, 0]];
    case 6: // octahedral: lone pairs fill +z/-z last -> square planar / square pyramidal
      return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    default:
      return fibonacciSphere(sn);
  }
}

function fibonacciSphere(n: number): [number, number, number][] {
  const pts: [number, number, number][] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / Math.max(1, n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const t = phi * i;
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  return pts;
}

function fail(symbols: string[], warning: BuildWarning): BuiltMolecule {
  // Lay the atoms out in a row so the 3D viewer still shows something.
  const atoms: Atom[] = symbols.map((symbol, i) => ({
    symbol,
    x: (i - (symbols.length - 1) / 2) * 1.6,
    y: 0,
    z: 0,
  }));
  const totalElectrons = symbols.reduce((s, sym) => s + (getElement(sym)?.z ?? 0), 0);
  const valenceElectrons = symbols.reduce((s, sym) => s + (getElement(sym)?.valence ?? 0), 0);
  const formula = hillFormula(symbols);
  return {
    name: formula || "—",
    formula: formula || "—",
    weight: `${totalMass(symbols).toFixed(2)} g/mol`,
    smiles: "—",
    cid: 0,
    atoms,
    bonds: [],
    vsepr: "",
    polar: false,
    description: "",
    lewis: { centralAtom: symbols[0] ?? "—", bondingPairs: 0, lonePairs: 0 },
    totalElectrons,
    valenceElectrons,
    domains: 0,
    lonePairs: 0,
    warning,
  };
}

// ─── Main builder ───────────────────────────────────────────────────────────────
export function buildMolecule(selection: Selection[]): BuiltMolecule {
  const symbols = expand(selection);

  // Validate every symbol is a known element.
  const unknown = symbols.find((s) => !getElement(s));
  if (unknown) return fail(symbols, { key: "warn.unknown", vars: { sym: unknown } });

  if (symbols.length === 0) return fail(symbols, { key: "warn.empty" });
  if (symbols.length === 1) return fail(symbols, { key: "warn.single" });

  const totalElectrons = symbols.reduce((s, sym) => s + getElement(sym)!.z, 0);
  const valenceElectrons = symbols.reduce((s, sym) => s + getElement(sym)!.valence, 0);

  // Homonuclear: only a diatomic (e.g. O₂, N₂, H₂) is in scope.
  const allSame = symbols.every((s) => s === symbols[0]);
  if (allSame) {
    if (symbols.length === 2) return diatomic(symbols[0], symbols[0], totalElectrons, valenceElectrons, false);
    return fail(symbols, { key: "warn.identical", vars: { n: symbols.length, sym: symbols[0] } });
  }

  // Choose central atom: lowest electronegativity among non-H, non-halogen
  // (ties broken by higher valence). H and halogens are forced terminal.
  const heavy = symbols.filter((s) => s !== "H");
  let pool = heavy.filter((s) => !HALOGENS.has(s));
  if (pool.length === 0) pool = heavy; // all halogens (e.g. ClF₃)

  const centralSym = pickCentral(pool);
  // Single-central scope: the central element must appear exactly once.
  if (symbols.filter((s) => s === centralSym).length !== 1) {
    return fail(symbols, { key: "warn.multicentral" });
  }

  const terminalSyms = removeFirst(symbols, centralSym);

  // Diatomic (central + 1 terminal): no real VSEPR geometry.
  if (terminalSyms.length === 1) {
    return diatomic(centralSym, terminalSyms[0], totalElectrons, valenceElectrons, true);
  }

  const central = getElement(centralSym)!;
  const nTerminals = terminalSyms.length;

  // ── Lewis / octet pass ──
  // sigma framework: one bond per terminal -> 2 electrons each.
  let remaining = valenceElectrons - 2 * nTerminals;
  if (remaining < 0) remaining = 0;

  // give each non-H terminal lone pairs toward its octet (6 e⁻ each as single bond)
  const nonHTerminals = terminalSyms.filter((s) => s !== "H").length;
  const terminalNeed = nonHTerminals * 6;
  const giveTerminals = Math.min(terminalNeed, remaining);
  remaining -= giveTerminals;

  // leftover electrons go on the central atom as lone pairs
  let centralLP = Math.ceil(remaining / 2);
  const bondOrders = terminalSyms.map(() => 1);

  // central electron count: 2 per sigma bond + lone electrons
  let centralElectrons = 2 * nTerminals + remaining;

  // force octet for period-2 central atoms (except octet exceptions) via π bonds
  const needsOctet = central.period <= 2 && !OCTET_EXCEPTIONS.has(centralSym);
  if (needsOctet && centralElectrons < 8) {
    let deficit = 8 - centralElectrons;
    // each π bond: +2 to central, consumes a lone pair from a non-H terminal.
    // Distribute π bonds round-robin so they spread evenly (CO₂ → [2,2] not [3,1]).
    let progressed = true;
    while (deficit >= 2 && progressed) {
      progressed = false;
      for (let i = 0; i < terminalSyms.length && deficit >= 2; i++) {
        if (terminalSyms[i] === "H" || bondOrders[i] >= 3) continue;
        bondOrders[i] += 1;
        centralElectrons += 2;
        deficit -= 2;
        progressed = true;
      }
    }
    // central lone pairs unchanged by π bonds in this simplified model
  }

  const sn = nTerminals + centralLP; // steric number
  const vseprKey = `${sn}-${centralLP}`;
  const info = VSEPR_DATA[vseprKey];
  const shape = info?.shape ?? `${sn} domains`;

  // ── Coordinates ──
  const dirs = directionSet(sn);
  const atoms: Atom[] = [{ symbol: centralSym, x: 0, y: 0, z: 0, lonePairs: centralLP }];
  const bonds: Bond[] = [];
  terminalSyms.forEach((sym, i) => {
    const [dx, dy, dz] = normalize(dirs[i] ?? [1, 0, 0]);
    const len = central.covalentRadius + covalentRadius(sym);
    atoms.push({ symbol: sym, x: +(dx * len).toFixed(3), y: +(dy * len).toFixed(3), z: +(dz * len).toFixed(3) });
    bonds.push([0, i + 1, bondOrders[i]]);
  });

  // ── Polarity ──
  const allTerminalsSame = terminalSyms.every((s) => s === terminalSyms[0]);
  const polar = !(allTerminalsSame && SYMMETRIC_SHAPES.has(shape));

  // Conventional hydride formulas are H-first for group 16+ central atoms
  // (H₂O, H₂S, H₂Se) but central-first elsewhere (NH₃, CH₄, SO₂, PCl₅).
  const allHTerminals = terminalSyms.every((s) => s === "H");
  const formula =
    allHTerminals && (central.group ?? 0) >= 16
      ? `H${sub(nTerminals)}${centralSym}`
      : centralFirstFormula(centralSym, terminalSyms);
  const angle = info?.angle ?? "—";
  const description =
    `${shape} geometry around the central ${central.name}` +
    (centralLP > 0 ? ` with ${centralLP} lone pair${centralLP > 1 ? "s" : ""}` : "") +
    `. Bond angle ${angle}. ${polar ? "Polar" : "Nonpolar"} molecule.`;

  return {
    name: formula,
    formula,
    weight: `${totalMass(symbols).toFixed(2)} g/mol`,
    smiles: "—",
    cid: 0,
    atoms,
    bonds,
    vsepr: info ? vseprKey : "",
    polar,
    description,
    lewis: { centralAtom: centralSym, bondingPairs: nTerminals, lonePairs: centralLP },
    totalElectrons,
    valenceElectrons,
    domains: sn,
    lonePairs: centralLP,
    warning: info ? undefined : { key: "warn.geometry", vars: { n: sn } },
  };
}

function pickCentral(syms: string[]): string {
  const uniq = Array.from(new Set(syms));
  uniq.sort((a, b) => {
    const ea = getElement(a)!;
    const eb = getElement(b)!;
    const ena = ea.electronegativity ?? 99;
    const enb = eb.electronegativity ?? 99;
    if (ena !== enb) return ena - enb; // lower EN first
    return eb.valence - ea.valence; // higher valence first
  });
  return uniq[0];
}

// Central-atom-first formula (e.g. NH₃, SO₂, PCl₅) — reads better than strict Hill
// order for this single-central builder.
function centralFirstFormula(central: string, terminals: string[]): string {
  const counts: Record<string, number> = {};
  for (const s of terminals) counts[s] = (counts[s] ?? 0) + 1;
  const ts = Object.keys(counts)
    .sort()
    .map((k) => k + sub(counts[k]))
    .join("");
  return central + ts;
}

function removeFirst(arr: string[], val: string): string[] {
  const i = arr.indexOf(val);
  if (i === -1) return [...arr];
  return [...arr.slice(0, i), ...arr.slice(i + 1)];
}

function diatomic(
  a: string,
  b: string,
  totalElectrons: number,
  valenceElectrons: number,
  hetero: boolean,
): BuiltMolecule {
  const ra = covalentRadius(a);
  const rb = covalentRadius(b);
  const len = ra + rb;
  // Homonuclear → A₂; heteronuclear → order by electronegativity ascending (HCl, CO).
  const ena = getElement(a)?.electronegativity ?? 99;
  const enb = getElement(b)?.electronegativity ?? 99;
  const formula = a === b ? a + sub(2) : ena <= enb ? a + b : b + a;

  // Bond order from the same octet math (O₂→2, N₂→3, CO→3, H₂/HCl/F₂→1).
  const needed = (a === "H" ? 2 : 8) + (b === "H" ? 2 : 8);
  const order = Math.max(1, Math.min(3, Math.round((needed - valenceElectrons) / 2)));
  return {
    name: formula,
    formula,
    weight: `${totalMass([a, b]).toFixed(2)} g/mol`,
    smiles: "—",
    cid: 0,
    atoms: [
      { symbol: a, x: -len / 2, y: 0, z: 0 },
      { symbol: b, x: len / 2, y: 0, z: 0 },
    ],
    bonds: [[0, 1, order]],
    vsepr: "diatomic",
    polar: hetero && a !== b,
    description: `Diatomic ${formula} — ${order === 3 ? "triple" : order === 2 ? "double" : "single"} bond, linear by definition (180°).${hetero && a !== b ? " Polar bond." : " Nonpolar."}`,
    lewis: { centralAtom: a, bondingPairs: order, lonePairs: 0 },
    totalElectrons,
    valenceElectrons,
    domains: 1,
    lonePairs: 0,
  };
}
