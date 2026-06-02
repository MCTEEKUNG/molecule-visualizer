"use client";

import { VSEPR_DATA, GEOM_ICONS, type Molecule } from "@/lib/chemistry";
import { useT } from "@/components/LangProvider";

export default function VseprCard({ molecule }: { molecule: Molecule }) {
  const { t, shape } = useT();
  const data = VSEPR_DATA[molecule.vsepr];
  const rows: [string, string | number][] = [
    [t("vc.geometry"), data ? shape(data.shape) : "—"],
    [t("vc.angles"), data?.angle ?? "—"],
    [t("vc.hybrid"), data?.hybridization ?? "—"],
    [t("vc.domains"), data?.domains ?? "—"],
    [t("vc.polarity"), molecule.polar ? t("polar") : t("nonpolar")],
    [t("vc.visual"), (data && GEOM_ICONS[data.shape]) ?? "·"],
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {rows.map(([label, val]) => (
        <div key={label} className="rounded-[10px] border border-line bg-white/[0.02] px-3 py-2.5">
          <div className="eyebrow mb-1">{label}</div>
          <div className="font-data text-sm font-semibold text-text">{val}</div>
        </div>
      ))}
    </div>
  );
}
