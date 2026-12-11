"use client";

import { getElement } from "@/lib/periodic-table";
import { categoryColor } from "@/lib/element-ui";
import { useT } from "@/components/LangProvider";

interface Props {
  counts: Record<string, number>;
  onAdd: (symbol: string) => void;
  onRemove: (symbol: string) => void;
  onClear: () => void;
}

export default function SelectionTray({ counts, onAdd, onRemove, onClear }: Props) {
  const { t } = useT();
  const entries = Object.entries(counts).filter(([, n]) => n > 0);
  const totalAtoms = entries.reduce((s, [, n]) => s + n, 0);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="eyebrow mr-1">{t("tray.title")}</span>

      {entries.length === 0 && (
        <span className="font-data text-[11px] text-text-faint">{t("tray.empty")}</span>
      )}

      {entries.map(([symbol, n]) => {
        const c = categoryColor(getElement(symbol)?.category ?? "unknown");
        return (
          <div
            key={symbol}
            className="flex items-center gap-1.5 rounded-lg border px-1.5 py-1"
            style={{ borderColor: `${c}40`, background: `${c}12` }}
          >
            <button
              onClick={() => onRemove(symbol)}
              aria-label={`Remove one ${symbol}`}
              className="flex h-7 w-7 items-center justify-center rounded-md [@media(pointer:coarse)]:h-10 [@media(pointer:coarse)]:w-10 font-data text-[16px] leading-none text-text-muted transition-colors hover:bg-white/10 hover:text-text active:bg-white/20"
            >
              −
            </button>
            <span className="font-data text-[13px] font-semibold" style={{ color: c }}>
              {symbol}
            </span>
            <span className="font-data text-[11px] text-text-faint">×{n}</span>
            <button
              onClick={() => onAdd(symbol)}
              aria-label={`Add one ${symbol}`}
              className="flex h-7 w-7 items-center justify-center rounded-md [@media(pointer:coarse)]:h-10 [@media(pointer:coarse)]:w-10 font-data text-[16px] leading-none text-text-muted transition-colors hover:bg-white/10 hover:text-text active:bg-white/20"
            >
              +
            </button>
          </div>
        );
      })}

      {entries.length > 0 && (
        <button
          onClick={onClear}
          className="ml-auto rounded-lg border border-line px-2.5 py-1 font-data text-[10px] uppercase tracking-wider text-text-faint transition-colors hover:border-amber/50 hover:text-amber"
        >
          {t("tray.clear")} ({totalAtoms})
        </button>
      )}
    </div>
  );
}
