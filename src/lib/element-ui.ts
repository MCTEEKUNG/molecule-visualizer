// Visual treatment for periodic-table tiles. Colors encode element category
// (the coloring is information), kept moderate so the lime "selected" state pops.

export const CATEGORY_COLORS: Record<string, string> = {
  "alkali metal": "#d8d8de",
  "alkaline earth metal": "#c2c2c9",
  "transition metal": "#e8e8ec",
  "post-transition metal": "#a8a8b0",
  metalloid: "#9a9aa3",
  "diatomic nonmetal": "#ffffff",
  "polyatomic nonmetal": "#f0f0f4",
  nonmetal: "#f0f0f4",
  "noble gas": "#8c8c96",
  halogen: "#fafafa",
  lanthanide: "#b4b4bc",
  actinide: "#cacad0",
  "unknown, probably transition metal": "#6c6c76",
  "unknown, probably post-transition metal": "#6c6c76",
  "unknown, probably metalloid": "#6c6c76",
  "unknown, predicted to be noble gas": "#6c6c76",
  "unknown": "#6c6c76",
};

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? "#6c6c76";
}

// Friendly category labels for the legend, in display order.
export const LEGEND: { label: string; key: string }[] = [
  { label: "Alkali", key: "alkali metal" },
  { label: "Alkaline earth", key: "alkaline earth metal" },
  { label: "Transition", key: "transition metal" },
  { label: "Post-transition", key: "post-transition metal" },
  { label: "Metalloid", key: "metalloid" },
  { label: "Nonmetal", key: "polyatomic nonmetal" },
  { label: "Halogen / reactive", key: "diatomic nonmetal" },
  { label: "Noble gas", key: "noble gas" },
  { label: "Lanthanide", key: "lanthanide" },
  { label: "Actinide", key: "actinide" },
];
