"use client";

import { useState } from "react";
import { type Molecule } from "@/lib/chemistry";
import { analyzePolarity, projectMolecule } from "@/lib/polarity";
import { getElement } from "@/lib/periodic-table";
import { categoryColor } from "@/lib/element-ui";
import { useT } from "@/components/LangProvider";

const LP_COLOR = "#ffcf8f"; // warm amber — lone-pair electrons
const NEG = "#ffb454"; // δ− / dipole arrows (amber = the one accent colour)
const POS = "#9cc7ff"; // δ+

// Angular distance between two angles, in [0, π].
function angDist(a: number, b: number) {
  let d = Math.abs(a - b) % (2 * Math.PI);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return d;
}

export default function LewisStructure({ molecule }: { molecule: Molecule }) {
  const { t } = useT();
  const { atoms, bonds } = molecule;
  const [showPol, setShowPol] = useState(true);
  const pol = analyzePolarity(molecule);
  const cx = 230;
  const cy = 178;
  const ring = 102;

  const term = atoms.slice(1);
  const n = term.length;
  const R = 118; // drawing radius for the farthest atom

  // Positions follow the real 3D shape (bent H₂O, pyramidal NH₃, linear CO₂…), so the Lewis
  // picture agrees with the dipole explanation. Falls back to an even ring if it can't.
  const projection = projectMolecule(atoms);
  const useShape = !!projection && atoms.length > 1;
  const pos = atoms.map((_, i) => {
    if (useShape && projection) {
      const p = projection.pts[i];
      return { x: cx + p.x * R, y: cy + p.y * R * 0.92, r: i === 0 ? 21 : 16 };
    }
    if (i === 0) return { x: cx, y: cy, r: 21 };
    const k = i - 1;
    const angle = n === 1 ? 0 : (2 * Math.PI * k) / n - Math.PI / 2;
    return { x: cx + ring * Math.cos(angle), y: cy + ring * Math.sin(angle), r: 16 };
  });

  // bond order touching each atom, and the angles toward its bonded neighbours
  const orderSum = atoms.map(() => 0);
  const neighbourAngles: number[][] = atoms.map(() => []);
  bonds.forEach(([a, b, order]) => {
    orderSum[a] += order;
    orderSum[b] += order;
    neighbourAngles[a].push(Math.atan2(pos[b].y - pos[a].y, pos[b].x - pos[a].x));
    neighbourAngles[b].push(Math.atan2(pos[a].y - pos[b].y, pos[a].x - pos[b].x));
  });

  // lone pairs per atom = (valence − bonds) / 2, computed uniformly so terminals
  // (F, O, Cl…) and the central atom both get the right count.
  const lonePairs = atoms.map((atom, i) => {
    const val = getElement(atom.symbol)?.valence ?? 0;
    return Math.max(0, Math.min(4, Math.round((val - orderSum[i]) / 2)));
  });

  // choose, for `count` lone pairs, the slot angles farthest from this atom's bonds
  const SLOTS = Array.from({ length: 8 }, (_, k) => (k * Math.PI) / 4);
  const lonePairAngles = (atomIdx: number, count: number) => {
    const bondsA = neighbourAngles[atomIdx];
    return [...SLOTS]
      .map((a) => ({ a, score: bondsA.length ? Math.min(...bondsA.map((b) => angDist(a, b))) : Math.PI }))
      .sort((x, y) => y.score - x.score)
      .slice(0, count)
      .map((s) => s.a);
  };

  // ── polarity overlay helpers ──
  const arrowHead = (x: number, y: number, ux: number, uy: number, size: number) => {
    const px = -uy;
    const py = ux;
    return `${x},${y} ${x - ux * size + px * size * 0.55},${y - uy * size + py * size * 0.55} ${x - ux * size - px * size * 0.55},${y - uy * size - py * size * 0.55}`;
  };
  // inset: bond dipoles + their vector sum, flattened onto the plane the molecule spreads in
  const proj = (v: [number, number, number]) => {
    if (!projection) return { x: v[pol.axes[0]], y: -v[pol.axes[1]] };
    const { e1, e2 } = projection;
    return { x: v[0] * e1[0] + v[1] * e1[1] + v[2] * e1[2], y: -(v[0] * e2[0] + v[1] * e2[1] + v[2] * e2[2]) };
  };
  const maxProj = Math.max(
    0.001,
    ...pol.bonds.map((b) => Math.hypot(proj(b.vec).x, proj(b.vec).y)),
    Math.hypot(proj(pol.net).x, proj(pol.net).y),
  );
  const iScale = 34 / maxProj;
  const IX = 398;
  const IY = 52;
  const verdictKey = pol.verdict === "none" ? "none" : pol.verdict;
  const negSym = pol.negAtom >= 0 ? atoms[pol.negAtom]?.symbol : "";
  const verdictWord = molecule.polar ? t("polar") : t("nonpolar");

  // distinct bond types for the chips (A–B, ΔEN)
  const chips = new Map<string, { label: string; dEN: number; polar: boolean; n: number }>();
  pol.bonds.forEach((b) => {
    const label = [atoms[b.a].symbol, atoms[b.b].symbol].sort().join("–");
    const c = chips.get(label);
    if (c) c.n += 1;
    else chips.set(label, { label, dEN: b.dEN, polar: b.polar, n: 1 });
  });

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div className="flex items-center justify-end gap-2">
        <span className="eyebrow hidden">{t("lewis.caption")}</span>
        <button
          onClick={() => setShowPol((v) => !v)}
          aria-pressed={showPol}
          className={`rounded-lg border px-2.5 py-1 font-data text-[9px] uppercase tracking-wider transition-colors ${
            showPol ? "border-amber/50 bg-amber/10 text-amber" : "border-line bg-white/5 text-text-faint hover:text-text"
          }`}
        >
          {t("lewis.pol.toggle")}
        </button>
      </div>
    <svg viewBox="0 0 460 356" className="h-auto max-h-[330px] w-full overflow-visible">
      <defs>
        <filter id="lewisglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* bonds */}
      {bonds.map(([a, b, order], i) => {
        const A = pos[a];
        const B = pos[b];
        if (!A || !B) return null;
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const x1 = A.x + ux * A.r;
        const y1 = A.y + uy * A.r;
        const x2 = B.x - ux * B.r;
        const y2 = B.y - uy * B.r;
        // perpendicular for multi-bond offset
        const px = -uy;
        const py = ux;
        const lines = order >= 3 ? [-5, 0, 5] : order >= 1.5 ? [-3, 3] : [0];
        const stroke = order >= 2 ? "#ffffff" : order === 1.5 ? "#d0d0d6" : "#a0a0aa";
        return (
          <g key={i}>
            {lines.map((o, j) => (
              <line
                key={j}
                x1={x1 + px * o}
                y1={y1 + py * o}
                x2={x2 + px * o}
                y2={y2 + py * o}
                stroke={stroke}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}

      {/* lone-pair electrons (drawn outside each atom circle) */}
      {atoms.map((_, i) =>
        lonePairAngles(i, lonePairs[i]).map((a, j) => {
          const R = pos[i].r + 11;
          const ex = pos[i].x + R * Math.cos(a);
          const ey = pos[i].y + R * Math.sin(a);
          const px = -Math.sin(a) * 3.6;
          const py = Math.cos(a) * 3.6;
          return (
            <g key={`lp-${i}-${j}`}>
              <circle cx={ex + px} cy={ey + py} r={2.7} fill={LP_COLOR} />
              <circle cx={ex - px} cy={ey - py} r={2.7} fill={LP_COLOR} />
            </g>
          );
        }),
      )}

      {/* polarity overlay: per-bond dipole arrows + ΔEN */}
      {showPol &&
        pol.bonds.map((bd, i) => {
          const F = pos[bd.from];
          const T = pos[bd.to];
          if (!F || !T || bd.dEN < 0.05) return null;
          const dx = T.x - F.x;
          const dy = T.y - F.y;
          const len = Math.hypot(dx, dy) || 1;
          const ux = dx / len;
          const uy = dy / len;
          const nx = -uy;
          const ny = ux;
          const off = 13;
          const x1 = F.x + ux * (F.r + 7) + nx * off;
          const y1 = F.y + uy * (F.r + 7) + ny * off;
          const x2 = T.x - ux * (T.r + 7) + nx * off;
          const y2 = T.y - uy * (T.r + 7) + ny * off;
          const op = bd.polar ? 1 : 0.4;
          const w = 1.4 + Math.min(1.6, bd.dEN * 1.1);
          const mx = (x1 + x2) / 2 + nx * 10;
          const my = (y1 + y2) / 2 + ny * 10;
          return (
            <g key={`dp-${i}`} opacity={op}>
              <line x1={x1} y1={y1} x2={x2 - ux * 6} y2={y2 - uy * 6} stroke={NEG} strokeWidth={w} strokeLinecap="round" />
              {/* + crossbar at the tail */}
              <line x1={x1 - nx * 4} y1={y1 - ny * 4} x2={x1 + nx * 4} y2={y1 + ny * 4} stroke={NEG} strokeWidth={w} strokeLinecap="round" />
              <polygon points={arrowHead(x2, y2, ux, uy, 8)} fill={NEG} />
              <text x={mx} y={my + 3} textAnchor="middle" fill={NEG} fontSize="9.5" fontFamily="var(--font-mono), monospace">
                {bd.dEN.toFixed(2)}
              </text>
            </g>
          );
        })}

      {/* atoms */}
      {atoms.map((atom, i) => (
        <g key={`atom-${i}`}>
          <circle
            cx={pos[i].x}
            cy={pos[i].y}
            r={pos[i].r}
            fill="#14141a"
            stroke={categoryColor(getElement(atom.symbol)?.category ?? "unknown")}
            strokeWidth={i === 0 ? 2.5 : 2}
            filter={i === 0 ? "url(#lewisglow)" : undefined}
          />
          <text
            x={pos[i].x}
            y={pos[i].y + (i === 0 ? 5 : 4)}
            textAnchor="middle"
            fill={categoryColor(getElement(atom.symbol)?.category ?? "unknown")}
            fontSize={i === 0 ? 15 : 13}
            fontWeight="bold"
            fontFamily="var(--font-mono), monospace"
          >
            {atom.symbol}
          </text>
        </g>
      ))}

      {/* δ+ / δ− partial charges */}
      {showPol &&
        atoms.map((_, i) => {
          const p = pol.partial[i];
          if (Math.abs(p) < 0.05) return null;
          const neg = p > 0;
          const dxo = pos[i].x - cx;
          const dyo = pos[i].y - cy;
          const lo = Math.hypot(dxo, dyo);
          let out = { x: dxo / (lo || 1), y: dyo / (lo || 1) };
          if (lo < 4) {
            // central atom: put the label in the free gap farthest from its bonds (and off the lone-pair slots)
            const ang = neighbourAngles[i];
            let bestA = -Math.PI / 4;
            let bestS = -1;
            for (let k = 0; k < 8; k++) {
              const a = Math.PI / 8 + (k * Math.PI) / 4;
              const sc = ang.length ? Math.min(...ang.map((b) => angDist(a, b))) : Math.PI;
              if (sc > bestS) {
                bestS = sc;
                bestA = a;
              }
            }
            out = { x: Math.cos(bestA), y: Math.sin(bestA) };
          }
          const d = pos[i].r + 18;
          return (
            <text
              key={`d-${i}`}
              x={pos[i].x + out.x * d}
              y={pos[i].y + out.y * d + 4}
              textAnchor="middle"
              fill={neg ? NEG : POS}
              fontSize="13"
              fontWeight="700"
              fontFamily="var(--font-mono), monospace"
            >
              {neg ? "δ−" : "δ+"}
            </text>
          );
        })}

      {/* inset: vector sum of the bond dipoles */}
      {showPol && pol.bonds.length > 0 && (
        <g>
          <rect x={IX - 52} y={IY - 50} width="104" height="118" rx="14" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" />
          {pol.bonds.map((bd, i) => {
            const v = proj(bd.vec);
            const l = Math.hypot(v.x, v.y) * iScale;
            if (l < 1) return null;
            const ux = v.x / Math.hypot(v.x, v.y);
            const uy = v.y / Math.hypot(v.x, v.y);
            return (
              <g key={`iv-${i}`} opacity="0.7">
                <line x1={IX} y1={IY} x2={IX + ux * l - ux * 5} y2={IY + uy * l - uy * 5} stroke={NEG} strokeWidth="1.5" />
                <polygon points={arrowHead(IX + ux * l, IY + uy * l, ux, uy, 5)} fill={NEG} />
              </g>
            );
          })}
          {(() => {
            const v = proj(pol.net);
            const m = Math.hypot(v.x, v.y);
            if (pol.netMag < 0.05 || m < 0.01) {
              return (
                <g>
                  <circle cx={IX} cy={IY} r="4.5" fill="#ffffff" />
                  <circle cx={IX} cy={IY} r="9" fill="none" stroke="#ffffff" strokeOpacity="0.5" />
                </g>
              );
            }
            const l = m * iScale;
            const ux = v.x / m;
            const uy = v.y / m;
            return (
              <g>
                <line x1={IX} y1={IY} x2={IX + ux * l - ux * 7} y2={IY + uy * l - uy * 7} stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
                <polygon points={arrowHead(IX + ux * l, IY + uy * l, ux, uy, 10)} fill="#ffffff" />
              </g>
            );
          })()}
          <text x={IX} y={IY + 58} textAnchor="middle" fill="#b4b4bc" fontSize="9.5" fontFamily="var(--font-mono), monospace">
            {pol.netMag < 0.05 ? t("lewis.pol.zero") : `μ ≈ ${pol.netMag.toFixed(2)}`}
          </text>
          <text x={IX} y={IY - 36} textAnchor="middle" fill="#7d7d87" fontSize="8.5" fontFamily="var(--font-mono), monospace" letterSpacing="0.1em">
            {t("lewis.pol.sum").toUpperCase()}
          </text>
        </g>
      )}
    </svg>
      </div>

    {showPol && pol.verdict !== "none" && (
      <div className="glass-inset rounded-xl p-3 sm:w-[270px] sm:shrink-0">
        <div className="mb-1.5 flex items-center gap-2 font-data text-[11px]">
          <span
            className={`rounded-md border px-2 py-0.5 font-semibold ${
              molecule.polar ? "border-amber/40 bg-amber/10 text-amber" : "border-white/30 bg-white/10 text-text"
            }`}
          >
            {verdictWord}
          </span>
          <span className="text-text-muted">{t("lewis.pol.title", { verdict: verdictWord })}</span>
        </div>
        <p className="text-[12px] leading-relaxed text-text-muted">
          {t(`lewis.pol.v.${verdictKey}`, { atom: negSym ?? "" })}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5 font-data text-[10px]">
          {[...chips.values()].map((c) => (
            <span
              key={c.label}
              className={`rounded-md border px-2 py-0.5 ${c.polar ? "border-amber/40 text-amber" : "border-line text-text-faint"}`}
            >
              {c.n > 1 ? `${c.n}× ` : ""}
              {c.label} · {t("lewis.pol.dn")} {c.dEN.toFixed(2)} · {c.polar ? t("lewis.pol.bondPolar") : t("lewis.pol.bondNonpolar")}
            </span>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-data text-[10px] text-text-faint">
          <span style={{ color: NEG }}>{t("lewis.pol.dminus")}</span>
          <span style={{ color: POS }}>{t("lewis.pol.dplus")}</span>
          <span>{t("lewis.pol.arrow")}</span>
        </div>
      </div>
    )}
    </div>
  );
}
