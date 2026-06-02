// ─── Types ─────────────────────────────────────────────────────────────────
export interface Atom {
  symbol: string;
  x: number;
  y: number;
  z: number;
  lonePairs?: number;
}

export type Bond = [number, number, number]; // [atomA, atomB, order]

export interface Molecule {
  name: string;
  formula: string;
  weight: string;
  smiles: string;
  cid: number;
  atoms: Atom[];
  bonds: Bond[];
  vsepr: string;
  polar: boolean;
  description: string;
  lewis: { centralAtom: string; bondingPairs: number; lonePairs: number };
}

export interface VseprInfo {
  shape: string;
  angle: string;
  hybridization: string;
  domains: number;
}

// ─── Atom constants ──────────────────────────────────────────────────────────
export const ATOM_COLORS: Record<string, string> = {
  H: "#e8e8e8", C: "#333333", N: "#4a90d9", O: "#e05252",
  S: "#e0c048", Cl: "#5ec45e", Br: "#b05a2a", F: "#90ee90",
  P: "#f0a030", I: "#8b008b", DEFAULT: "#aaaaaa",
};

export const ATOM_RADII: Record<string, number> = {
  H: 0.31, C: 0.77, N: 0.75, O: 0.73, F: 0.71,
  Cl: 0.99, Br: 1.14, S: 1.03, P: 1.06, DEFAULT: 0.8,
};

// ─── VSEPR Engine ─────────────────────────────────────────────────────────────
export const VSEPR_DATA: Record<string, VseprInfo> = {
  "2-0": { shape: "Linear", angle: "180°", hybridization: "sp", domains: 2 },
  "3-0": { shape: "Trigonal Planar", angle: "120°", hybridization: "sp²", domains: 3 },
  "3-1": { shape: "Bent", angle: "~119°", hybridization: "sp²", domains: 3 },
  "4-0": { shape: "Tetrahedral", angle: "109.5°", hybridization: "sp³", domains: 4 },
  "4-1": { shape: "Trigonal Pyramidal", angle: "~107°", hybridization: "sp³", domains: 4 },
  "4-2": { shape: "Bent", angle: "~104.5°", hybridization: "sp³", domains: 4 },
  "5-0": { shape: "Trigonal Bipyramidal", angle: "90°/120°", hybridization: "sp³d", domains: 5 },
  "5-1": { shape: "Seesaw", angle: "~173°/~101°", hybridization: "sp³d", domains: 5 },
  "5-2": { shape: "T-Shaped", angle: "~87°", hybridization: "sp³d", domains: 5 },
  "5-3": { shape: "Linear", angle: "180°", hybridization: "sp³d", domains: 5 },
  "6-0": { shape: "Octahedral", angle: "90°", hybridization: "sp³d²", domains: 6 },
  "6-1": { shape: "Square Pyramidal", angle: "~90°", hybridization: "sp³d²", domains: 6 },
  "6-2": { shape: "Square Planar", angle: "90°", hybridization: "sp³d²", domains: 6 },
  diatomic: { shape: "Linear", angle: "180°", hybridization: "—", domains: 1 },
};

export const GEOM_ICONS: Record<string, string> = {
  Linear: "━━●━━",
  Bent: "╱●╲",
  "Trigonal Planar": "△",
  Tetrahedral: "⬡",
  "Trigonal Pyramidal": "▲",
  Octahedral: "✦",
  Seesaw: "⊹",
  "T-Shaped": "⊤",
  "Square Planar": "⊞",
  "Square Pyramidal": "⊿",
};

// ─── Molecule Database ────────────────────────────────────────────────────────
export const MOLECULE_DB: Record<string, Molecule> = {
  h2o: {
    name: "Water", formula: "H₂O", weight: "18.02 g/mol", smiles: "O", cid: 962,
    atoms: [
      { symbol: "O", x: 0, y: 0, z: 0, lonePairs: 2 },
      { symbol: "H", x: -0.96, y: -0.23, z: 0 },
      { symbol: "H", x: 0.96, y: -0.23, z: 0 },
    ],
    bonds: [[0, 1, 1], [0, 2, 1]],
    vsepr: "4-2", polar: true,
    description: "A bent molecule with two lone pairs on oxygen. The lone pairs compress the bond angle to ~104.5°.",
    lewis: { centralAtom: "O", bondingPairs: 2, lonePairs: 2 },
  },
  ch4: {
    name: "Methane", formula: "CH₄", weight: "16.04 g/mol", smiles: "C", cid: 297,
    atoms: [
      { symbol: "C", x: 0, y: 0, z: 0, lonePairs: 0 },
      { symbol: "H", x: 0.63, y: 0.63, z: 0.63 },
      { symbol: "H", x: -0.63, y: -0.63, z: 0.63 },
      { symbol: "H", x: -0.63, y: 0.63, z: -0.63 },
      { symbol: "H", x: 0.63, y: -0.63, z: -0.63 },
    ],
    bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]],
    vsepr: "4-0", polar: false,
    description: "Perfect tetrahedral geometry. All four C-H bonds are equivalent with 109.5° angles.",
    lewis: { centralAtom: "C", bondingPairs: 4, lonePairs: 0 },
  },
  nh3: {
    name: "Ammonia", formula: "NH₃", weight: "17.03 g/mol", smiles: "N", cid: 222,
    atoms: [
      { symbol: "N", x: 0, y: 0, z: 0, lonePairs: 1 },
      { symbol: "H", x: 0, y: 0.94, z: -0.33 },
      { symbol: "H", x: 0.82, y: -0.47, z: -0.33 },
      { symbol: "H", x: -0.82, y: -0.47, z: -0.33 },
    ],
    bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]],
    vsepr: "4-1", polar: true,
    description: "Trigonal pyramidal shape due to one lone pair on nitrogen compressing bond angles to ~107°.",
    lewis: { centralAtom: "N", bondingPairs: 3, lonePairs: 1 },
  },
  chcl3: {
    name: "Chloroform", formula: "CHCl₃", weight: "119.38 g/mol", smiles: "ClC(Cl)Cl", cid: 6212,
    atoms: [
      { symbol: "C", x: 0, y: 0, z: 0, lonePairs: 0 },
      { symbol: "H", x: 0, y: 1.09, z: 0 },
      { symbol: "Cl", x: 0, y: -0.63, z: 1.82 },
      { symbol: "Cl", x: 1.57, y: -0.63, z: -0.91 },
      { symbol: "Cl", x: -1.57, y: -0.63, z: -0.91 },
    ],
    bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]],
    vsepr: "4-0", polar: true,
    description: "Tetrahedral carbon with three electronegative Cl atoms creating a net dipole moment.",
    lewis: { centralAtom: "C", bondingPairs: 4, lonePairs: 0 },
  },
  co2: {
    name: "Carbon Dioxide", formula: "CO₂", weight: "44.01 g/mol", smiles: "O=C=O", cid: 280,
    atoms: [
      { symbol: "C", x: 0, y: 0, z: 0, lonePairs: 0 },
      { symbol: "O", x: -1.16, y: 0, z: 0, lonePairs: 2 },
      { symbol: "O", x: 1.16, y: 0, z: 0, lonePairs: 2 },
    ],
    bonds: [[0, 1, 2], [0, 2, 2]],
    vsepr: "2-0", polar: false,
    description: "Linear molecule with two double bonds. Individual C=O dipoles cancel giving zero net dipole.",
    lewis: { centralAtom: "C", bondingPairs: 2, lonePairs: 0 },
  },
  benzene: {
    name: "Benzene", formula: "C₆H₆", weight: "78.11 g/mol", smiles: "c1ccccc1", cid: 241,
    atoms: [
      { symbol: "C", x: 1.40, y: 0, z: 0 },
      { symbol: "C", x: 0.70, y: 1.21, z: 0 },
      { symbol: "C", x: -0.70, y: 1.21, z: 0 },
      { symbol: "C", x: -1.40, y: 0, z: 0 },
      { symbol: "C", x: -0.70, y: -1.21, z: 0 },
      { symbol: "C", x: 0.70, y: -1.21, z: 0 },
      { symbol: "H", x: 2.49, y: 0, z: 0 },
      { symbol: "H", x: 1.24, y: 2.15, z: 0 },
      { symbol: "H", x: -1.24, y: 2.15, z: 0 },
      { symbol: "H", x: -2.49, y: 0, z: 0 },
      { symbol: "H", x: -1.24, y: -2.15, z: 0 },
      { symbol: "H", x: 1.24, y: -2.15, z: 0 },
    ],
    bonds: [
      [0, 1, 1.5], [1, 2, 1.5], [2, 3, 1.5], [3, 4, 1.5], [4, 5, 1.5], [5, 0, 1.5],
      [0, 6, 1], [1, 7, 1], [2, 8, 1], [3, 9, 1], [4, 10, 1], [5, 11, 1],
    ],
    vsepr: "3-0", polar: false,
    description: "Planar aromatic ring with delocalized π electrons. All C-C bonds are equivalent (1.5 bond order).",
    lewis: { centralAtom: "C", bondingPairs: 3, lonePairs: 0 },
  },
  ethanol: {
    name: "Ethanol", formula: "C₂H₅OH", weight: "46.07 g/mol", smiles: "CCO", cid: 702,
    atoms: [
      { symbol: "C", x: -1.23, y: 0.23, z: 0 },
      { symbol: "C", x: 0, y: -0.51, z: 0 },
      { symbol: "O", x: 1.17, y: 0.35, z: 0 },
      { symbol: "H", x: -2.12, y: -0.38, z: 0 },
      { symbol: "H", x: -1.25, y: 0.87, z: 0.88 },
      { symbol: "H", x: -1.25, y: 0.87, z: -0.88 },
      { symbol: "H", x: 0.02, y: -1.15, z: 0.88 },
      { symbol: "H", x: 0.02, y: -1.15, z: -0.88 },
      { symbol: "H", x: 2.00, y: -0.15, z: 0 },
    ],
    bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1], [1, 6, 1], [1, 7, 1], [2, 8, 1]],
    vsepr: "4-0", polar: true,
    description: "Contains a hydroxyl group (-OH). Polar molecule capable of hydrogen bonding.",
    lewis: { centralAtom: "C", bondingPairs: 4, lonePairs: 0 },
  },
  so2: {
    name: "Sulfur Dioxide", formula: "SO₂", weight: "64.06 g/mol", smiles: "O=S=O", cid: 1119,
    atoms: [
      { symbol: "S", x: 0, y: 0, z: 0, lonePairs: 1 },
      { symbol: "O", x: -1.43, y: 0, z: 0, lonePairs: 2 },
      { symbol: "O", x: 0.72, y: 1.24, z: 0, lonePairs: 2 },
    ],
    bonds: [[0, 1, 2], [0, 2, 2]],
    vsepr: "3-1", polar: true,
    description: "Bent molecule with one lone pair on sulfur. The lone pair causes ~119° bond angle.",
    lewis: { centralAtom: "S", bondingPairs: 2, lonePairs: 1 },
  },
};

export const ALIASES: Record<string, string> = {
  water: "h2o", h2o: "h2o",
  methane: "ch4", ch4: "ch4",
  ammonia: "nh3", nh3: "nh3",
  chloroform: "chcl3", chcl3: "chcl3",
  "carbon dioxide": "co2", co2: "co2",
  benzene: "benzene", c6h6: "benzene",
  ethanol: "ethanol", alcohol: "ethanol", c2h5oh: "ethanol",
  "sulfur dioxide": "so2", so2: "so2",
};

export function findMolecule(query: string): Molecule | null {
  const key = query.toLowerCase().trim();
  const aliasKey = ALIASES[key];
  if (aliasKey && MOLECULE_DB[aliasKey]) return MOLECULE_DB[aliasKey];
  const match = Object.values(MOLECULE_DB).find(
    (m) => m.name.toLowerCase() === key || m.formula.toLowerCase() === key,
  );
  return match ?? null;
}
