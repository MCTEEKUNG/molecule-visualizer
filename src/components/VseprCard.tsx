"use client";

import { VSEPR_DATA, GEOM_ICONS, type Molecule } from "@/lib/chemistry";

export default function VseprCard({ molecule }: { molecule: Molecule }) {
  const data = VSEPR_DATA[molecule.vsepr];
  const rows: [string, string | number][] = [
    ["Geometry", data?.shape ?? "—"],
    ["Bond Angles", data?.angle ?? "—"],
    ["Hybridization", data?.hybridization ?? "—"],
    ["Electron Domains", data?.domains ?? "—"],
    ["Polarity", molecule.polar ? "Polar ⚡" : "Nonpolar ○"],
    ["Visual", (data && GEOM_ICONS[data.shape]) ?? "·"],
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {rows.map(([label, val]) => (
        <div key={label} className="rounded-[10px] border border-white/[0.07] bg-white/[0.03] px-3 py-2.5">
          <div className="mb-1 text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
          <div className="font-mono text-sm font-semibold text-slate-200">{val}</div>
        </div>
      ))}
    </div>
  );
}
