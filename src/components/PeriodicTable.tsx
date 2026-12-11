"use client";

import { useState } from "react";
import { ELEMENTS, type Element } from "@/lib/periodic-table";
import { categoryColor } from "@/lib/element-ui";
import { useT } from "@/components/LangProvider";

interface Props {
  counts: Record<string, number>;
  onAdd: (symbol: string) => void;
  onRemove: (symbol: string) => void;
}

export default function PeriodicTable({ counts, onAdd, onRemove }: Props) {
  const { t } = useT();
  const [hover, setHover] = useState<Element | null>(null);

  return (
    <div className="w-full">
      {/* hovered-element readout strip */}
      <div className="mb-3 flex min-h-[34px] items-center justify-between gap-3">
        <div className="eyebrow">{t("pt.title")}</div>
        {hover ? (
          <div className="flex items-center gap-3 font-data text-[11px]">
            <span style={{ color: categoryColor(hover.category) }} className="text-sm font-semibold">
              {hover.symbol}
            </span>
            <span className="text-text">{hover.name}</span>
            <span className="text-text-faint">Z{hover.z}</span>
            <span className="text-text-faint">{t("pt.val")} {hover.valence}e⁻</span>
            <span className="text-text-faint">EN {hover.electronegativity ?? "—"}</span>
          </div>
        ) : (
          <div className="font-data text-[11px] text-text-faint">{t("pt.hint")}</div>
        )}
      </div>

      <div className="-mx-1 overflow-x-auto px-1 pb-1">
      <div
        className="grid w-full min-w-[540px] gap-[3px] sm:min-w-[440px]"
        style={{ gridTemplateColumns: "repeat(18, minmax(0, 1fr))" }}
      >
        {ELEMENTS.map((el) => {
          const c = categoryColor(el.category);
          const n = counts[el.symbol] ?? 0;
          const selected = n > 0;
          return (
            <button
              key={el.z}
              onClick={() => onAdd(el.symbol)}
              onContextMenu={(e) => {
                e.preventDefault();
                onRemove(el.symbol);
              }}
              onMouseEnter={() => setHover(el)}
              onMouseLeave={() => setHover(null)}
              title={`${el.name} — ${t("pt.add")}`}
              aria-label={`${el.name}, atomic number ${el.z}${selected ? `, ${n} selected` : ""}`}
              className="group relative flex aspect-square flex-col items-center justify-center rounded-[5px] border transition-[transform,box-shadow,background-color,border-color,color] duration-150 hover:z-10 hover:scale-[1.12] active:scale-95"
              style={{
                gridColumn: el.gridCol,
                gridRow: el.gridRow,
                color: c,
                background: selected ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.05)",
                borderColor: selected ? "#ffffff" : "rgba(255,255,255,0.13)",
                boxShadow: selected ? "0 0 12px var(--reactive-glow)" : "none",
              }}
            >
              <span className="pointer-events-none absolute left-[3px] top-[2px] font-data text-[6px] leading-none text-text-faint">
                {el.z}
              </span>
              <span
                className="pointer-events-none font-data text-[clamp(8px,0.95vw,13px)] font-semibold leading-none"
                style={{ color: selected ? "var(--reactive)" : c }}
              >
                {el.symbol}
              </span>
              {selected && (
                <span className="pointer-events-none absolute -right-1 -top-1 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-white px-1 font-data text-[8px] font-bold text-black">
                  {n}
                </span>
              )}
            </button>
          );
        })}

        {/* f-block link markers in the main body (group 3, periods 6 & 7) */}
        <div
          className="flex items-center justify-center rounded-[5px] border border-dashed text-text-faint"
          style={{ gridColumn: 3, gridRow: 6, borderColor: "var(--line)" }}
        >
          <span className="font-data text-[7px]">57–71</span>
        </div>
        <div
          className="flex items-center justify-center rounded-[5px] border border-dashed text-text-faint"
          style={{ gridColumn: 3, gridRow: 7, borderColor: "var(--line)" }}
        >
          <span className="font-data text-[7px]">89–103</span>
        </div>
      </div>
      </div>
    </div>
  );
}
