"use client";

import { type Molecule } from "@/lib/chemistry";
import { elementColor, getElement } from "@/lib/periodic-table";
import { useT } from "@/components/LangProvider";

const LP_COLOR = "#ffcf8f"; // warm amber — lone-pair electrons

// Angular distance between two angles, in [0, π].
function angDist(a: number, b: number) {
  let d = Math.abs(a - b) % (2 * Math.PI);
  if (d > Math.PI) d = 2 * Math.PI - d;
  return d;
}

export default function LewisStructure({ molecule }: { molecule: Molecule }) {
  const { t } = useT();
  const { atoms, bonds } = molecule;
  const cx = 230;
  const cy = 178;
  const ring = 102;

  const term = atoms.slice(1);
  const n = term.length;

  // positions + radius for every atom (index 0 = central)
  const pos = atoms.map((_, i) => {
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

  return (
    <svg viewBox="0 0 460 356" className="h-full w-full overflow-visible">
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
        const stroke = order >= 2 ? "#c4f042" : order === 1.5 ? "#9be36b" : "#aeb6c2";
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

      {/* atoms */}
      {atoms.map((atom, i) => (
        <g key={`atom-${i}`}>
          <circle
            cx={pos[i].x}
            cy={pos[i].y}
            r={pos[i].r}
            fill="#11161c"
            stroke={elementColor(atom.symbol)}
            strokeWidth={i === 0 ? 2.5 : 2}
            filter={i === 0 ? "url(#lewisglow)" : undefined}
          />
          <text
            x={pos[i].x}
            y={pos[i].y + (i === 0 ? 5 : 4)}
            textAnchor="middle"
            fill={elementColor(atom.symbol)}
            fontSize={i === 0 ? 15 : 13}
            fontWeight="bold"
            fontFamily="var(--font-mono), monospace"
          >
            {atom.symbol}
          </text>
        </g>
      ))}

      <text x="230" y="344" textAnchor="middle" fill="#5b636e" fontSize="11" fontFamily="var(--font-mono), monospace">
        {t("lewis.caption")} · {molecule.formula}
      </text>
    </svg>
  );
}
