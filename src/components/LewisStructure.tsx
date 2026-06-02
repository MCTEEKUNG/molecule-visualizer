"use client";

import { ATOM_COLORS, type Molecule } from "@/lib/chemistry";

export default function LewisStructure({ molecule }: { molecule: Molecule }) {
  const { atoms, bonds } = molecule;
  const cx = 200;
  const cy = 150;
  const r = 80;
  const bondingAtoms = atoms.slice(1);
  const n = bondingAtoms.length;

  const pts = bondingAtoms.map((_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  });

  const lonePairDots = (x: number, y: number, angle: number, keyPrefix: string) => {
    const d = 14;
    const perp = angle + Math.PI / 2;
    return [
      <circle key={`${keyPrefix}-a`} cx={x + d * Math.cos(perp)} cy={y + d * Math.sin(perp)} r={2.5} fill="#94a3b8" />,
      <circle
        key={`${keyPrefix}-b`}
        cx={x + d * Math.cos(perp) + 7 * Math.cos(angle)}
        cy={y + d * Math.sin(perp) + 7 * Math.sin(angle)}
        r={2.5}
        fill="#94a3b8"
      />,
    ];
  };

  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {bonds.map(([a, b, order], i) => {
        const from = a === 0 ? { x: cx, y: cy } : pts[a - 1];
        const to = b === 0 ? { x: cx, y: cy } : pts[b - 1];
        if (!from || !to) return null;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = (-dy / len) * 4;
        const uy = (dx / len) * 4;

        if (order >= 2) {
          return (
            <g key={i}>
              <line x1={from.x + ux} y1={from.y + uy} x2={to.x + ux} y2={to.y + uy} stroke="#7dd3fc" strokeWidth="2.5" />
              <line x1={from.x - ux} y1={from.y - uy} x2={to.x - ux} y2={to.y - uy} stroke="#7dd3fc" strokeWidth="2.5" />
            </g>
          );
        }
        return <line key={i} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="#94a3b8" strokeWidth="2.5" />;
      })}

      <circle cx={cx} cy={cy} r={18} fill="#1e293b" stroke={ATOM_COLORS[atoms[0].symbol] ?? "#888"} strokeWidth="2.5" filter="url(#glow)" />
      <text x={cx} y={cy + 5} textAnchor="middle" fill={ATOM_COLORS[atoms[0].symbol] ?? "#aaa"} fontSize="14" fontWeight="bold" fontFamily="monospace">
        {atoms[0].symbol}
      </text>

      {(atoms[0].lonePairs ?? 0) > 0 &&
        Array.from({ length: atoms[0].lonePairs ?? 0 }).map((_, i) => {
          const a = (i / (atoms[0].lonePairs ?? 1)) * Math.PI * 2 + Math.PI * 1.5;
          return <g key={`clp-${i}`}>{lonePairDots(cx, cy, a, `clp-${i}`)}</g>;
        })}

      {bondingAtoms.map((atom, i) => (
        <g key={i}>
          <circle cx={pts[i].x} cy={pts[i].y} r={14} fill="#1e293b" stroke={ATOM_COLORS[atom.symbol] ?? "#888"} strokeWidth="2" />
          <text x={pts[i].x} y={pts[i].y + 5} textAnchor="middle" fill={ATOM_COLORS[atom.symbol] ?? "#aaa"} fontSize="12" fontWeight="bold" fontFamily="monospace">
            {atom.symbol}
          </text>
        </g>
      ))}

      <text x="200" y="285" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">
        Lewis Structure — {molecule.formula}
      </text>
    </svg>
  );
}
