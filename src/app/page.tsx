"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { MOLECULE_DB, VSEPR_DATA, type Molecule } from "@/lib/chemistry";
import { buildMolecule, type BuiltMolecule } from "@/lib/builder";
import { getElement } from "@/lib/periodic-table";
import { GROUP_COLORS, LEGEND } from "@/lib/element-ui";
import { useT } from "@/components/LangProvider";
import type { Lang } from "@/lib/i18n";
import PeriodicTable from "@/components/PeriodicTable";
import SelectionTray from "@/components/SelectionTray";
import LewisStructure from "@/components/LewisStructure";
import VseprCard from "@/components/VseprCard";
import AnimatedNumber from "@/components/AnimatedNumber";

const ThreeViewer = dynamic(() => import("@/components/ThreeViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center font-data text-[11px] text-text-faint">
      initializing 3D engine…
    </div>
  ),
});

type ViewMode = "ballandstick" | "spacefill" | "wireframe";
type Tab = "3d" | "lewis";

const bondColor = (order: number) => (order >= 2 ? "#ffffff" : order === 1.5 ? "#d0d0d6" : "#8e8e98");

function Panel({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex flex-col glass rounded-2xl ${className}`}>
      {title && <div className="eyebrow shrink-0 border-b border-line px-4 py-2.5">{title}</div>}
      <div className="min-h-0 flex-1 p-4">{children}</div>
    </section>
  );
}

export default function Home() {
  const { t, shape, bond, cat, lang, setLang } = useT();
  const [counts, setCounts] = useState<Record<string, number>>({ C: 1, H: 4 });
  const [preset, setPreset] = useState<Molecule | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("ballandstick");
  const [tab, setTab] = useState<Tab>("3d");
  const [showLabels, setShowLabels] = useState(true);

  const selection = useMemo(
    () => Object.entries(counts).filter(([, n]) => n > 0).map(([symbol, count]) => ({ symbol, count })),
    [counts],
  );
  const built: BuiltMolecule = useMemo(() => buildMolecule(selection), [selection]);
  const molecule: Molecule | BuiltMolecule = preset ?? built;

  const totalElectrons = molecule.atoms.reduce((s, a) => s + (getElement(a.symbol)?.z ?? 0), 0);
  const valenceElectrons = molecule.atoms.reduce((s, a) => s + (getElement(a.symbol)?.valence ?? 0), 0);
  const atomCount = molecule.atoms.length;

  const warning = !preset ? built.warning : undefined;
  const domains = !preset ? built.domains : (VSEPR_DATA[molecule.vsepr]?.domains ?? molecule.lewis.bondingPairs + molecule.lewis.lonePairs);
  const lonePairs = !preset ? built.lonePairs : molecule.lewis.lonePairs;
  const vseprInfo = VSEPR_DATA[molecule.vsepr];
  const isEmpty = atomCount === 0;
  const shapeName = vseprInfo ? shape(vseprInfo.shape) : null;

  const addAtom = (symbol: string) => {
    setPreset(null);
    setCounts((c) => ({ ...c, [symbol]: (c[symbol] ?? 0) + 1 }));
  };
  const removeAtom = (symbol: string) => {
    setPreset(null);
    setCounts((c) => {
      const n = (c[symbol] ?? 0) - 1;
      const next = { ...c };
      if (n <= 0) delete next[symbol];
      else next[symbol] = n;
      return next;
    });
  };
  const clearAll = () => {
    setPreset(null);
    setCounts({});
  };
  const loadExample = (m: Molecule) => {
    setPreset(m);
    const c: Record<string, number> = {};
    for (const a of m.atoms) c[a.symbol] = (c[a.symbol] ?? 0) + 1;
    setCounts(c);
  };

  return (
    <div className="relative z-[1] flex min-h-[100svh] flex-col lg:h-[100svh] lg:overflow-hidden">
      {/* ─── Header ─── */}
      <header className="fold-header z-50 flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line bg-white/[0.04] px-4 py-3 shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl sm:px-6">
        <div className="order-1 flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/30 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]">
            <span className="h-2 w-2 animate-labpulse rounded-full bg-reactive shadow-[0_0_10px_var(--reactive-glow)]" />
          </div>
          <div className="leading-none">
            <div className="text-[17px] font-extrabold tracking-tight text-text">
              VALENCE<span className="text-reactive">.</span>
            </div>
            <div className="eyebrow mt-1">{t("app.tag")}</div>
          </div>
        </div>

        <div className="order-3 flex w-full items-center gap-1.5 font-data text-[10px] sm:order-2 sm:ml-auto sm:w-auto sm:flex-wrap sm:text-[11px]">
          <Stat label={t("hdr.sumE")} value={totalElectrons} accent />
          <Stat label={t("hdr.valence")} value={valenceElectrons} />
          {!isEmpty && shapeName && <Chip>{shapeName}</Chip>}
          {!isEmpty && (
            <span
              className={`glass-sm whitespace-nowrap rounded-xl px-2 py-1.5 sm:px-3 font-semibold transition-colors ${
                molecule.polar
                  ? "border-amber/40 bg-amber/10 text-amber"
                  : "border-reactive/40 bg-reactive/10 text-reactive"
              }`}
            >
              {molecule.polar ? t("polar") : t("nonpolar")}
            </span>
          )}
        </div>
        <div className="order-2 sm:order-3">
          <LangToggle lang={lang} setLang={setLang} />
        </div>
      </header>

      <main className="fold-main mx-auto flex w-full max-w-[1480px] flex-1 flex-col gap-3 px-4 pb-[calc(env(safe-area-inset-bottom)_+_1.75rem)] sm:px-6 lg:min-h-0 lg:overflow-hidden lg:pb-4 lg:pt-3">
        {/* ─── Stage + Periodic keyboard ─── */}
        <div className="fold-top grid flex-1 gap-3 lg:min-h-0 lg:grid-cols-[1.05fr_1fr]">
          {/* Stage */}
          <section className="reveal relative flex fold-stage min-h-[clamp(340px,50svh,560px)] min-w-0 flex-col overflow-hidden glass rounded-2xl md:min-h-[clamp(300px,36svh,440px)] lg:min-h-0" style={{ "--rd": "60ms" } as React.CSSProperties}>
            {/* studio atmosphere behind the molecule */}
            <div
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background:
                  "radial-gradient(58% 58% at 50% 44%, rgba(255,255,255,0.09), transparent 70%)",
              }}
            />
            <div className="pointer-events-none absolute left-4 top-3.5 z-10 sm:pr-28">
              <div className="text-xl font-bold tracking-tight text-text sm:text-2xl">{molecule.name}</div>
              <div className="mt-1 flex flex-wrap items-center gap-2 font-data text-[11px]">
                <span className="text-reactive">{molecule.formula}</span>
                <span className="fold-hide hidden text-text-faint sm:inline">{molecule.weight}</span>
                {shapeName && (
                  <span className="fold-hide hidden rounded border border-line px-1.5 py-0.5 text-text-muted sm:inline">
                    {shapeName}
                  </span>
                )}
                <span className={`hidden sm:inline ${molecule.polar ? "text-amber" : "text-reactive"}`}>
                  {molecule.polar ? t("polar") : t("nonpolar")}
                </span>
              </div>
            </div>

            <div className="absolute left-3 right-3 top-[4.5rem] z-10 flex flex-row flex-wrap items-center gap-2 sm:left-auto sm:right-3 sm:top-3 sm:flex-col sm:items-end">
              <div className="flex gap-1 glass-sm rounded-xl p-0.5">
                {([["3d", t("tab.3d")], ["lewis", t("tab.lewis")]] as [Tab, string][]).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`rounded-lg px-3 py-1 font-data text-[10px] uppercase tracking-wider transition-colors ${
                      tab === id ? "bg-white text-black shadow-[0_0_14px_rgba(255,255,255,0.35)]" : "text-text-faint hover:text-text"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {tab === "3d" && (
                <>
                  <div className="flex gap-1 glass-sm rounded-xl p-0.5">
                    {(
                      [
                        ["ballandstick", t("view.ballstick")],
                        ["spacefill", t("view.spacefill")],
                        ["wireframe", t("view.wire")],
                      ] as [ViewMode, string][]
                    ).map(([m, l]) => (
                      <button
                        key={m}
                        onClick={() => setViewMode(m)}
                        className={`rounded-lg px-2 py-1 font-data text-[9px] uppercase tracking-wider transition-colors ${
                          viewMode === m ? "bg-white/20 text-text" : "text-text-faint hover:text-text"
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => setShowLabels((v) => !v)}
                    className={`rounded-lg border px-2.5 py-1 font-data text-[9px] uppercase tracking-wider transition-colors ${
                      showLabels ? "border-reactive/50 bg-reactive/10 text-reactive" : "border-line bg-white/5 text-text-faint hover:text-text"
                    }`}
                  >
                    {showLabels ? t("labels.on") : t("labels.off")}
                  </button>
                </>
              )}
            </div>

            <div className="relative z-[1] min-h-0 flex-1 pt-[8.5rem] sm:pt-0">
              {isEmpty ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center">
                  <div className="font-data text-[12px] text-text-muted">{t("empty.title")}</div>
                  <div className="font-data text-[11px] text-text-faint">{t("empty.sub")} ↓</div>
                </div>
              ) : tab === "3d" ? (
                <ThreeViewer molecule={molecule} viewMode={viewMode} showLabels={showLabels} />
              ) : (
                <div className="flex h-full w-full overflow-y-auto p-4 sm:px-6 sm:pb-5 sm:pt-[4.25rem]">
                  <div className="m-auto w-full max-w-[860px]">
                    <LewisStructure molecule={molecule} />
                  </div>
                </div>
              )}
            </div>

            {tab === "3d" && !isEmpty && (
              <div className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 px-4 text-center font-data text-[10px] text-text-faint">
                {t("hint.rotate")}
              </div>
            )}
            {warning && (
              <div className="absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 rounded-xl border border-amber/40 bg-amber/[0.14] px-3 py-2 font-data text-[11px] text-amber backdrop-blur">
                <span className="shrink-0 text-sm">⚠</span>
                <span>{t(warning.key, warning.vars)}</span>
              </div>
            )}
          </section>

          {/* Periodic keyboard */}
          <section className="fold-table reveal flex min-h-0 min-w-0 flex-col glass rounded-2xl lg:overflow-hidden" style={{ "--rd": "140ms" } as React.CSSProperties}>
            <div className="flex min-h-0 flex-1 flex-col p-4 lg:overflow-y-auto">
              <PeriodicTable counts={counts} onAdd={addAtom} onRemove={removeAtom} />
              <div className="order-first mb-3 flex flex-wrap gap-x-4 gap-y-1.5 border-b border-line pb-3">
                {LEGEND.map((l) => (
                  <div key={l.key} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: GROUP_COLORS[l.key] }} />
                    <span className="font-data text-[10px] text-text-faint">{cat(l.key)}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* ─── Composition tray + examples ─── */}
        <div className="fold-tray reveal grid shrink-0 gap-3 md:grid-cols-2 lg:grid-cols-[1fr_auto]" style={{ "--rd": "210ms" } as React.CSSProperties}>
          <div className="glass rounded-2xl px-4 py-3">
            <SelectionTray counts={counts} onAdd={addAtom} onRemove={removeAtom} onClear={clearAll} />
          </div>
          <div className="flex flex-wrap items-center gap-2 glass rounded-2xl px-4 py-3">
            <span className="eyebrow mr-1">{t("ex.title")}</span>
            {Object.values(MOLECULE_DB).map((m) => (
              <button
                key={m.formula}
                onClick={() => loadExample(m)}
                className={`rounded-lg border px-2.5 py-1 font-data text-[11px] transition-colors ${
                  preset?.name === m.name
                    ? "border-reactive/60 bg-reactive/10 text-reactive"
                    : "border-line text-text-muted hover:text-text"
                }`}
              >
                {m.formula}
              </button>
            ))}
          </div>
        </div>

        {/* ─── Data strip ─── */}
        <div className="fold-data reveal grid shrink-0 gap-3 sm:grid-cols-3" style={{ "--rd": "280ms" } as React.CSSProperties}>
          <Panel title={t("panel.electron")}>
            <div className="grid grid-cols-2 gap-2">
              <Readout label={t("ro.total")} value={totalElectrons} big accent />
              <Readout label={t("ro.valence")} value={valenceElectrons} big />
              <Readout label={t("ro.atoms")} value={atomCount} />
              <Readout label={t("ro.lonepairs")} value={lonePairs} />
            </div>
          </Panel>

          <Panel title={t("panel.vsepr")}>
            <VseprCard molecule={molecule} />
            <div className="mt-2 flex items-center justify-between font-data text-[11px]">
              <span className="text-text-faint">{t("vsepr.domains")}</span>
              <span className="font-semibold text-text">{domains || "—"}</span>
            </div>
          </Panel>

          <Panel title={t("panel.bonds")}>
            {molecule.bonds.length === 0 ? (
              <div className="font-data text-[11px] text-text-faint">{t("bonds.none")}</div>
            ) : (
              <div className="flex max-h-[120px] flex-col gap-1.5 overflow-y-auto pr-1">
                {molecule.bonds.map(([a, b, order], i) => (
                  <div key={i} className="flex items-center gap-2 font-data text-[11px]">
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: bondColor(order) }} />
                    <span className="text-text">
                      {molecule.atoms[a]?.symbol}
                      <span className="text-text-faint">—</span>
                      {molecule.atoms[b]?.symbol}
                    </span>
                    <span className="ml-auto text-text-faint">{bond(order)}</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <footer className="fold-footer shrink-0 text-center font-data text-[10px] text-text-faint">{t("footer")}</footer>
      </main>
    </div>
  );
}

function Stat({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="flex items-center gap-2 glass-sm whitespace-nowrap rounded-xl px-2 py-1.5 sm:px-3">
      <span className="text-text-faint">{label}</span>
      <AnimatedNumber value={value} className={`text-sm font-semibold ${accent ? "text-reactive" : "text-text"}`} />
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="glass-sm whitespace-nowrap rounded-xl px-2 py-1.5 sm:px-3 font-semibold text-text-muted">{children}</span>
  );
}

function Readout({ label, value, big = false, accent = false }: { label: string; value: number; big?: boolean; accent?: boolean }) {
  return (
    <div className="glass-inset rounded-xl px-3 py-2.5">
      <div className="eyebrow mb-1">{label}</div>
      <AnimatedNumber
        value={value}
        className={`block font-data font-semibold ${big ? "text-2xl" : "text-base"} ${accent ? "text-reactive" : "text-text"}`}
      />
    </div>
  );
}

function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="flex glass-sm rounded-xl p-0.5">
      {(["en", "th"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`rounded-lg px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
            lang === l ? "bg-white text-black shadow-[0_0_14px_rgba(255,255,255,0.35)]" : "text-text-faint hover:text-text"
          }`}
        >
          {l === "en" ? "EN" : "ไทย"}
        </button>
      ))}
    </div>
  );
}
