"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  MOLECULE_DB,
  VSEPR_DATA,
  ATOM_COLORS,
  findMolecule,
  type Molecule,
} from "@/lib/chemistry";
import LewisStructure from "@/components/LewisStructure";
import VseprCard from "@/components/VseprCard";

const ThreeViewer = dynamic(() => import("@/components/ThreeViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-sm text-slate-600">
      Loading 3D viewer…
    </div>
  ),
});

type ViewMode = "ballandstick" | "spacefill" | "wireframe";
type Tab = "3d" | "lewis";

function Panel({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[rgba(15,23,42,0.8)] backdrop-blur-xl">
      {title && (
        <div className="border-b border-white/[0.05] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.1em] text-slate-600">
          {title}
        </div>
      )}
      <div className="p-3.5">{children}</div>
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [molecule, setMolecule] = useState<Molecule>(MOLECULE_DB.h2o);
  const [viewMode, setViewMode] = useState<ViewMode>("ballandstick");
  const [activeTab, setActiveTab] = useState<Tab>("3d");
  const [error, setError] = useState("");

  const vseprData = VSEPR_DATA[molecule.vsepr];

  const search = (q?: string) => {
    const term = q ?? query;
    setError("");
    const found = findMolecule(term);
    if (found) {
      setMolecule(found);
    } else {
      setError(`"${term}" not found. Try: Water, Methane, NH3, CO2, Benzene, Chloroform, Ethanol, SO2`);
    }
  };

  const atomCounts = molecule.atoms.reduce<Record<string, number>>((acc, a) => {
    acc[a.symbol] = (acc[a.symbol] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#020817] via-[#0a0f1e] to-[#060d1a] text-slate-200">
      {/* Background blobs */}
      <div className="pointer-events-none fixed -right-[10%] -top-[20%] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.08)_0%,transparent_70%)]" />
      <div className="pointer-events-none fixed -bottom-[10%] -left-[5%] h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.06)_0%,transparent_70%)]" />

      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-white/[0.05] bg-[rgba(2,8,23,0.7)] px-6 py-3.5 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 text-base">
            ⚗
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-slate-100">MoleculeAI</div>
            <div className="text-[9px] font-medium uppercase tracking-[0.1em] text-slate-700">Visualizer</div>
          </div>
        </div>

        <div className="mx-6 flex max-w-[500px] flex-1 items-center gap-2">
          <div className="relative flex-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              placeholder="Search molecule… (e.g. Water, CH4, Benzene)"
              className="w-full rounded-[10px] border border-white/10 bg-white/[0.06] py-2 pl-3.5 pr-10 text-[13px] text-slate-200 outline-none transition-colors focus:border-blue-500/50"
            />
            <button
              onClick={() => search()}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-gradient-to-br from-blue-500 to-indigo-500 px-2.5 py-1 text-xs text-white"
            >
              ⌕
            </button>
          </div>
        </div>

        <div className="text-[11px] text-slate-700">v2.0 · Next.js</div>
      </header>

      {/* Main grid */}
      <div className="mx-auto grid h-[calc(100vh-61px)] max-w-[1400px] grid-cols-1 gap-3.5 p-3.5 lg:grid-cols-[220px_1fr_260px]">
        {/* LEFT */}
        <div className="flex flex-col gap-3 overflow-auto">
          <Panel title="Quick Access">
            <div className="flex flex-col gap-1">
              {Object.values(MOLECULE_DB).map((m) => {
                const active = molecule.name === m.name;
                return (
                  <button
                    key={m.formula}
                    onClick={() => {
                      setQuery(m.name);
                      search(m.name);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-[7px] text-left text-xs transition-all ${
                      active
                        ? "border-blue-500/40 bg-blue-500/20 text-blue-300"
                        : "border-transparent text-slate-400 hover:bg-white/[0.04]"
                    }`}
                  >
                    <span>{m.name}</span>
                    <span className="font-mono text-[10px] text-slate-700">{m.formula}</span>
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="Atom Colors">
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(ATOM_COLORS)
                .filter(([k]) => k !== "DEFAULT")
                .map(([sym, color]) => (
                  <div key={sym} className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
                    <span className="font-mono text-[11px] text-slate-500">{sym}</span>
                  </div>
                ))}
            </div>
          </Panel>
        </div>

        {/* CENTER */}
        <div className="flex flex-col gap-3">
          {error && (
            <div className="rounded-[10px] border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between rounded-[14px] border border-white/[0.06] bg-[rgba(15,23,42,0.8)] px-[18px] py-3 backdrop-blur-xl">
            <div>
              <div className="text-xl font-bold tracking-tight text-slate-100">{molecule.name}</div>
              <div className="mt-0.5 flex gap-3.5">
                <span className="font-mono text-xs text-blue-500">{molecule.formula}</span>
                <span className="text-xs text-slate-600">{molecule.weight}</span>
                <span className={`text-[11px] ${molecule.polar ? "text-amber-500" : "text-emerald-500"}`}>
                  {molecule.polar ? "⚡ Polar" : "○ Nonpolar"}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="rounded-md border border-indigo-500/30 bg-indigo-500/20 px-2.5 py-1 text-[11px] text-indigo-300">
                {vseprData?.shape ?? "—"}
              </span>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/[0.15] px-2.5 py-1 font-mono text-[11px] text-emerald-300">
                {vseprData?.hybridization ?? "—"}
              </span>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1">
            {([["3d", "3D Viewer"], ["lewis", "Lewis Structure"]] as [Tab, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`rounded-lg px-4 py-[7px] text-xs font-semibold transition-all ${
                  activeTab === id
                    ? "bg-gradient-to-br from-blue-500 to-indigo-500 text-white"
                    : "border border-white/[0.06] bg-white/[0.04] text-slate-500"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="relative min-h-[400px] flex-1 overflow-hidden rounded-2xl border border-white/[0.06] bg-[rgba(15,23,42,0.8)] backdrop-blur-xl">
            {activeTab === "3d" && (
              <>
                <div className="absolute right-3 top-3 z-10 flex gap-1.5">
                  {(
                    [
                      ["ballandstick", "Ball & Stick"],
                      ["spacefill", "Space Fill"],
                      ["wireframe", "Wireframe"],
                    ] as [ViewMode, string][]
                  ).map(([m, l]) => (
                    <button
                      key={m}
                      onClick={() => setViewMode(m)}
                      className={`rounded-md border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition-all ${
                        viewMode === m
                          ? "border-blue-500/60 bg-blue-500/40 text-blue-300"
                          : "border-white/10 bg-black/50 text-slate-500"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <div className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 text-[10px] text-slate-700">
                  Drag to rotate · Scroll to zoom
                </div>
                <ThreeViewer molecule={molecule} viewMode={viewMode} />
              </>
            )}

            {activeTab === "lewis" && (
              <div className="flex h-full w-full items-center justify-center">
                <div className="w-[90%] max-w-[400px]">
                  <LewisStructure molecule={molecule} />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="flex flex-col gap-3 overflow-auto">
          <Panel title="Molecular Properties">
            <div className="flex flex-col gap-2">
              {(
                [
                  ["Formula", molecule.formula],
                  ["Molar Mass", molecule.weight],
                  ["SMILES", molecule.smiles],
                  ["PubChem CID", String(molecule.cid)],
                ] as [string, string][]
              ).map(([k, v]) => (
                <div key={k} className="border-b border-white/[0.04] pb-2">
                  <div className="mb-0.5 text-[10px] uppercase tracking-wide text-slate-600">{k}</div>
                  <div className="break-all font-mono text-[13px] text-slate-300">{v}</div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="VSEPR Geometry">
            <VseprCard molecule={molecule} />
          </Panel>

          <Panel title="Description">
            <p className="m-0 text-xs leading-7 text-slate-500">{molecule.description}</p>
          </Panel>

          <Panel title="Atom Inventory">
            <div className="flex flex-col gap-1.5">
              {Object.entries(atomCounts).map(([sym, cnt]) => (
                <div key={sym} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ background: ATOM_COLORS[sym] ?? "#aaa" }} />
                  <span className="flex-1 font-mono text-xs text-slate-400">{sym}</span>
                  <div className="relative h-1 flex-[4] rounded-sm" style={{ background: `${ATOM_COLORS[sym] ?? "#aaa"}33` }}>
                    <div
                      className="absolute left-0 top-0 h-full rounded-sm"
                      style={{
                        width: `${(cnt / molecule.atoms.length) * 100}%`,
                        background: ATOM_COLORS[sym] ?? "#aaa",
                      }}
                    />
                  </div>
                  <span className="min-w-4 text-right text-[11px] text-slate-600">{cnt}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
