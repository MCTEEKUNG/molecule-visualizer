// Bilingual (English / Thai) strings for the UI.

export type Lang = "en" | "th";

type Dict = Record<string, string>;

export const STRINGS: Record<Lang, Dict> = {
  en: {
    "app.tag": "Molecule Lab · Bun",
    "hdr.sumE": "Σ e⁻",
    "hdr.valence": "valence",
    "hdr.formula": "formula",
    "hdr.shape": "shape",

    polar: "polar",
    nonpolar: "nonpolar",

    "tab.3d": "3D",
    "tab.lewis": "Lewis",
    "view.ballstick": "Ball·Stick",
    "view.spacefill": "Space-fill",
    "view.wire": "Wire",
    "labels.on": "Labels on",
    "labels.off": "Labels off",
    "hint.rotate": "drag to rotate · scroll to zoom",
    "empty.title": "no atoms in the chamber",
    "empty.sub": "tap elements on the periodic keyboard",

    "pt.title": "Periodic keyboard",
    "pt.hint": "Click an element to add it · hover for details",
    "pt.add": "left-click to add · right-click to remove",
    "pt.val": "val",

    "tray.title": "Composition",
    "tray.empty": "empty — pick elements below",
    "tray.clear": "Clear",

    "ex.title": "Examples",

    "panel.electron": "Electron budget",
    "ro.total": "Total e⁻",
    "ro.valence": "Valence e⁻",
    "ro.atoms": "Atoms",
    "ro.lonepairs": "Lone pairs",
    "panel.vsepr": "VSEPR geometry",
    "vsepr.domains": "electron domains",
    "panel.bonds": "Bonds",
    "bonds.none": "no bonds formed",

    "vc.geometry": "Geometry",
    "vc.angles": "Bond angles",
    "vc.hybrid": "Hybridization",
    "vc.domains": "Electron domains",
    "vc.polarity": "Polarity",
    "vc.visual": "Visual",
    "lewis.pol.toggle": "Show polarity",
    "lewis.pol.title": "Why {verdict}?",
    "lewis.pol.dn": "ΔEN",
    "lewis.pol.dminus": "δ− electron-rich",
    "lewis.pol.dplus": "δ+ electron-poor",
    "lewis.pol.arrow": "arrow → toward the more electronegative atom",
    "lewis.pol.bondPolar": "polar bond",
    "lewis.pol.bondNonpolar": "nonpolar bond",
    "lewis.pol.sum": "dipole sum",
    "lewis.pol.zero": "μ = 0",
    "lewis.pol.v.nonpolarBonds": "Every bond joins atoms with nearly the same electronegativity (ΔEN < 0.4), so no bond has a real dipole. Nothing to add up → nonpolar.",
    "lewis.pol.v.cancel": "The bonds are polar, but the shape is symmetric: the bond dipoles point in opposite directions and cancel out (net μ ≈ 0) → nonpolar.",
    "lewis.pol.v.polar": "The bond dipoles do not cancel because the shape is uneven. They add up to a net dipole pointing toward {atom} (the δ− side) → polar.",
    "lewis.pol.v.none": "No bonds to analyse yet.",

    "lewis.caption": "Lewis structure",

    footer: "single-central VSEPR model · educational approximation · Bun + Next.js + three.js",

    "warn.empty": "Add elements from the periodic table to build a molecule.",
    "warn.single": "A single atom can't form a bond — add another element.",
    "warn.identical": "No single-central structure for {n} identical {sym} atoms.",
    "warn.multicentral": "Multiple candidate central atoms — this builder handles single-central molecules only.",
    "warn.geometry": "Unusual geometry ({n} domains) — shown as a best-effort layout.",
    "warn.unknown": 'Unknown element "{sym}".',
  },
  th: {
    "app.tag": "ห้องแล็บโมเลกุล · Bun",
    "hdr.sumE": "e⁻ รวม",
    "hdr.valence": "เวเลนซ์",
    "hdr.formula": "สูตร",
    "hdr.shape": "รูปทรง",

    polar: "มีขั้ว",
    nonpolar: "ไม่มีขั้ว",

    "tab.3d": "3 มิติ",
    "tab.lewis": "ลิวอิส",
    "view.ballstick": "บอล·แท่ง",
    "view.spacefill": "เต็มปริมาตร",
    "view.wire": "โครงลวด",
    "labels.on": "ป้ายเปิด",
    "labels.off": "ป้ายปิด",
    "hint.rotate": "ลากเพื่อหมุน · เลื่อนเพื่อซูม",
    "empty.title": "ยังไม่มีอะตอมในห้องทดลอง",
    "empty.sub": "แตะธาตุบนแป้นตารางธาตุ",

    "pt.title": "แป้นตารางธาตุ",
    "pt.hint": "คลิกธาตุเพื่อเพิ่ม · ชี้เพื่อดูรายละเอียด",
    "pt.add": "คลิกซ้ายเพื่อเพิ่ม · คลิกขวาเพื่อลบ",
    "pt.val": "เวเลนซ์",

    "tray.title": "องค์ประกอบ",
    "tray.empty": "ว่าง — เลือกธาตุด้านล่าง",
    "tray.clear": "ล้าง",

    "ex.title": "ตัวอย่าง",

    "panel.electron": "งบอิเล็กตรอน",
    "ro.total": "อิเล็กตรอนรวม",
    "ro.valence": "เวเลนซ์อิเล็กตรอน",
    "ro.atoms": "จำนวนอะตอม",
    "ro.lonepairs": "คู่โดดเดี่ยว",
    "panel.vsepr": "รูปทรง VSEPR",
    "vsepr.domains": "โดเมนอิเล็กตรอน",
    "panel.bonds": "พันธะ",
    "bonds.none": "ไม่เกิดพันธะ",

    "vc.geometry": "รูปทรง",
    "vc.angles": "มุมพันธะ",
    "vc.hybrid": "ไฮบริไดเซชัน",
    "vc.domains": "โดเมนอิเล็กตรอน",
    "vc.polarity": "ความมีขั้ว",
    "vc.visual": "สัญลักษณ์",
    "lewis.pol.toggle": "แสดงความมีขั้ว",
    "lewis.pol.title": "ทำไมจึง{verdict}?",
    "lewis.pol.dn": "ΔEN",
    "lewis.pol.dminus": "δ− อุดมอิเล็กตรอน",
    "lewis.pol.dplus": "δ+ ขาดอิเล็กตรอน",
    "lewis.pol.arrow": "ลูกศร → ชี้ไปทางอะตอมที่อิเล็กโทรเนกาติวิตีมากกว่า",
    "lewis.pol.bondPolar": "พันธะมีขั้ว",
    "lewis.pol.bondNonpolar": "พันธะไม่มีขั้ว",
    "lewis.pol.sum": "ผลรวมไดโพล",
    "lewis.pol.zero": "μ = 0",
    "lewis.pol.v.nonpolarBonds": "ทุกพันธะเชื่อมอะตอมที่มีค่าอิเล็กโทรเนกาติวิตีใกล้เคียงกัน (ΔEN < 0.4) จึงไม่มีไดโพลที่มีนัยสำคัญ ไม่มีอะไรให้รวมกัน → ไม่มีขั้ว",
    "lewis.pol.v.cancel": "พันธะแต่ละอันมีขั้ว แต่รูปร่างโมเลกุลสมมาตร ไดโพลของพันธะชี้ตรงข้ามกันและหักล้างกันหมด (μ รวม ≈ 0) → ไม่มีขั้ว",
    "lewis.pol.v.polar": "ไดโพลของพันธะหักล้างกันไม่หมดเพราะรูปร่างไม่สมมาตร รวมกันได้ไดโพลสุทธิชี้ไปทาง {atom} (ด้าน δ−) → มีขั้ว",
    "lewis.pol.v.none": "ยังไม่มีพันธะให้วิเคราะห์",

    "lewis.caption": "โครงสร้างลิวอิส",

    footer: "แบบจำลอง VSEPR อะตอมกลางเดี่ยว · ค่าประมาณเพื่อการศึกษา · Bun + Next.js + three.js",

    "warn.empty": "เพิ่มธาตุจากตารางธาตุเพื่อสร้างโมเลกุล",
    "warn.single": "อะตอมเดียวเกิดพันธะไม่ได้ — เพิ่มธาตุอีกตัว",
    "warn.identical": "ไม่มีโครงสร้างอะตอมกลางเดี่ยวสำหรับ {sym} จำนวน {n} อะตอมที่เหมือนกัน",
    "warn.multicentral": "มีอะตอมกลางได้หลายตัว — ตัวสร้างนี้รองรับเฉพาะโมเลกุลอะตอมกลางเดี่ยว",
    "warn.geometry": "รูปทรงไม่ปกติ ({n} โดเมน) — แสดงแบบประมาณการ",
    "warn.unknown": 'ไม่รู้จักธาตุ "{sym}"',
  },
};

// VSEPR shape names → Thai (English shapes used as keys; English version is identity).
const SHAPE_TH: Record<string, string> = {
  Linear: "เส้นตรง",
  Bent: "มุมงอ",
  "Trigonal Planar": "สามเหลี่ยมแบนราบ",
  "Trigonal Pyramidal": "พีระมิดฐานสามเหลี่ยม",
  Tetrahedral: "ทรงสี่หน้า",
  "Trigonal Bipyramidal": "พีระมิดคู่ฐานสามเหลี่ยม",
  Seesaw: "กระดานหก",
  "T-Shaped": "รูปตัว T",
  Octahedral: "ทรงแปดหน้า",
  "Square Pyramidal": "พีระมิดฐานสี่เหลี่ยม",
  "Square Planar": "สี่เหลี่ยมแบนราบ",
};

const BOND_TH: Record<number, string> = { 1: "เดี่ยว", 1.5: "แอโรมาติก", 2: "คู่", 3: "สาม" };
const BOND_EN: Record<number, string> = { 1: "single", 1.5: "aromatic", 2: "double", 3: "triple" };

const CAT_LABEL: Record<Lang, Record<string, string>> = {
  en: {
    "alkali metal": "Alkali",
    "alkaline earth metal": "Alkaline earth",
    "transition metal": "Transition",
    "post-transition metal": "Post-transition",
    metalloid: "Metalloid",
    "polyatomic nonmetal": "Nonmetal",
    "diatomic nonmetal": "Halogen / reactive",
    "noble gas": "Noble gas",
    lanthanide: "Lanthanide",
    actinide: "Actinide",
    metal: "Metals",
    nonmetal: "Nonmetals",
    other: "Metalloids & noble gases",
    unknown: "Unknown",
  },
  th: {
    "alkali metal": "แอลคาไล",
    "alkaline earth metal": "แอลคาไลน์เอิร์ท",
    "transition metal": "แทรนซิชัน",
    "post-transition metal": "หลังแทรนซิชัน",
    metalloid: "กึ่งโลหะ",
    "polyatomic nonmetal": "อโลหะ",
    "diatomic nonmetal": "แฮโลเจน / ว่องไว",
    "noble gas": "แก๊สมีตระกูล",
    lanthanide: "แลนทาไนด์",
    actinide: "แอกทิไนด์",
    metal: "โลหะ",
    nonmetal: "อโลหะ",
    other: "กึ่งโลหะ & แก๊สมีตระกูล",
    unknown: "ไม่ทราบ",
  },
};

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export function shapeName(lang: Lang, shape: string): string {
  return lang === "th" ? SHAPE_TH[shape] ?? shape : shape;
}

export function bondLabel(lang: Lang, order: number): string {
  return (lang === "th" ? BOND_TH : BOND_EN)[order] ?? `order ${order}`;
}

export function catLabel(lang: Lang, key: string): string {
  return CAT_LABEL[lang][key] ?? CAT_LABEL.en[key] ?? key;
}
