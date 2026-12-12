// Bond-dipole analysis used by the Lewis view to *explain* polarity, not just label it.
// Everything is derived from electronegativity (EN) differences and the 3D coordinates,
// so the verdict always agrees with the geometry.

import { type Molecule } from "@/lib/chemistry";
import { getElement } from "@/lib/periodic-table";

export const POLAR_BOND_MIN = 0.4; // ΔEN below this ≈ nonpolar covalent
const ZERO = 0.05; // net dipole below this counts as cancelled

export interface BondDipole {
  a: number;
  b: number;
  dEN: number; // |ΔEN|
  from: number; // δ+ atom index (arrow tail)
  to: number; // δ− atom index (arrow head)
  polar: boolean; // ΔEN ≥ POLAR_BOND_MIN
  vec: [number, number, number]; // dipole vector, magnitude = ΔEN, pointing toward δ−
}

export type Verdict = "none" | "nonpolarBonds" | "cancel" | "polar";

export interface PolarityInfo {
  bonds: BondDipole[];
  partial: number[]; // per atom: >0 ⇒ δ− (pulls electrons), <0 ⇒ δ+
  net: [number, number, number];
  netMag: number;
  verdict: Verdict;
  negAtom: number; // most δ− atom (-1 if none)
  axes: [number, number]; // best 2 axes for a flat projection
}

const en = (sym: string) => getElement(sym)?.electronegativity ?? null;

export function analyzePolarity(m: Pick<Molecule, "atoms" | "bonds">): PolarityInfo {
  const partial = m.atoms.map(() => 0);
  const net: [number, number, number] = [0, 0, 0];
  const bonds: BondDipole[] = [];

  for (const [a, b] of m.bonds) {
    const A = m.atoms[a];
    const B = m.atoms[b];
    if (!A || !B) continue;
    const ea = en(A.symbol);
    const eb = en(B.symbol);
    if (ea == null || eb == null) continue;
    const d = eb - ea;
    const mag = Math.abs(d);
    const from = d >= 0 ? a : b;
    const to = d >= 0 ? b : a;
    const P = m.atoms[from];
    const Q = m.atoms[to];
    const u: [number, number, number] = [Q.x - P.x, Q.y - P.y, Q.z - P.z];
    const len = Math.hypot(...u) || 1;
    const vec: [number, number, number] = [(u[0] / len) * mag, (u[1] / len) * mag, (u[2] / len) * mag];
    partial[to] += mag;
    partial[from] -= mag;
    for (let i = 0; i < 3; i++) net[i] += vec[i];
    bonds.push({ a, b, dEN: mag, from, to, polar: mag >= POLAR_BOND_MIN, vec });
  }

  const netMag = Math.hypot(...net);
  let verdict: Verdict = "none";
  if (bonds.length) {
    if (!bonds.some((x) => x.polar)) verdict = "nonpolarBonds";
    else if (netMag < ZERO) verdict = "cancel";
    else verdict = "polar";
  }
  let negAtom = -1;
  partial.forEach((p, i) => {
    if (p > ZERO && (negAtom < 0 || p > partial[negAtom])) negAtom = i;
  });

  // flatten along the axis the atoms vary least in
  const variance = [0, 1, 2].map((k) => {
    const vals = m.atoms.map((at) => [at.x, at.y, at.z][k]);
    const mean = vals.reduce((s, v) => s + v, 0) / (vals.length || 1);
    return vals.reduce((s, v) => s + (v - mean) ** 2, 0);
  });
  const drop = variance.indexOf(Math.min(...variance));
  const axes = ([0, 1, 2].filter((k) => k !== drop) as [number, number]);

  return { bonds, partial, net, netMag, verdict, negAtom, axes };
}

// ── 2D drawing positions that respect the real 3D shape ──────────────────────
export interface Projection {
  e1: [number, number, number];
  e2: [number, number, number];
  pts: { x: number; y: number }[]; // centred on the centroid, farthest atom at distance 1
}

type V3 = [number, number, number];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function basisFromAngles(a: number, b: number): [V3, V3] {
  // R = Rz(b) · Rx(a); e1 = R·x̂, e2 = R·ŷ
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  return [
    [cb, sb, 0],
    [-sb * ca, cb * ca, sa],
  ];
}

function layout(atoms: { x: number; y: number; z: number }[], e1: V3, e2: V3) {
  const c: V3 = [0, 0, 0];
  atoms.forEach((at) => {
    c[0] += at.x / atoms.length;
    c[1] += at.y / atoms.length;
    c[2] += at.z / atoms.length;
  });
  const raw = atoms.map((at) => {
    const p: V3 = [at.x - c[0], at.y - c[1], at.z - c[2]];
    return { x: dot(p, e1), y: -dot(p, e2) };
  });
  const maxR = Math.max(1e-6, ...raw.map((p) => Math.hypot(p.x, p.y)));
  let minD = Infinity;
  for (let i = 0; i < raw.length; i++)
    for (let j = i + 1; j < raw.length; j++) minD = Math.min(minD, Math.hypot(raw[i].x - raw[j].x, raw[i].y - raw[j].y));
  return { pts: raw.map((p) => ({ x: p.x / maxR, y: p.y / maxR })), score: raw.length > 1 ? minD / maxR : 1, maxR };
}

/** Pick the flat view that shows the molecule's real shape without atoms landing on top of each other. */
export function projectMolecule(atoms: { x: number; y: number; z: number }[]): Projection | null {
  if (atoms.length === 0) return null;
  const variance = [0, 1, 2].map((k) => {
    const vals = atoms.map((at) => [at.x, at.y, at.z][k]);
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    return vals.reduce((s, v) => s + (v - mean) ** 2, 0);
  });
  const drop = variance.indexOf(Math.min(...variance));
  const unit = (k: number): V3 => [k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0];
  const [k1, k2] = [0, 1, 2].filter((k) => k !== drop);
  const candidates: { e1: V3; e2: V3 }[] = [{ e1: unit(k1), e2: unit(k2) }];
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
    const [e1, e2] = basisFromAngles((a * Math.PI) / 6 + 0.17, (b * Math.PI) / 6 + 0.11);
    candidates.push({ e1, e2 });
  }
  let best = null as null | { e1: V3; e2: V3; pts: Projection["pts"]; score: number; maxR: number };
  let first = null as typeof best;
  candidates.forEach((cd, i) => {
    const L = layout(atoms, cd.e1, cd.e2);
    const entry = { ...cd, pts: L.pts, score: L.score, maxR: L.maxR };
    if (i === 0) first = entry;
    if (!best || entry.score > best.score) best = entry;
  });
  // prefer the clean axis-aligned view of the plane the molecule lives in when it is readable
  const pick = first && first.maxR > 1e-3 && first.score >= 0.3 ? first : best!;
  return { e1: pick.e1, e2: pick.e2, pts: pick.pts };
}
