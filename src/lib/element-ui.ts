// Visual treatment for periodic-table tiles. Colors encode element category
// (the coloring is information), kept moderate so the lime "selected" state pops.

export const CATEGORY_COLORS: Record<string, string> = {
  "alkali metal": "#ff7a5c",
  "alkaline earth metal": "#ffb454",
  "transition metal": "#6fb0ff",
  "post-transition metal": "#5fd0c0",
  metalloid: "#b58cff",
  "diatomic nonmetal": "#c4f042",
  "polyatomic nonmetal": "#9be36b",
  nonmetal: "#9be36b",
  "noble gas": "#ff6fae",
  halogen: "#7fe0c0",
  lanthanide: "#8fd0ff",
  actinide: "#ff9bc4",
  "unknown, probably transition metal": "#7a828d",
  "unknown, probably post-transition metal": "#7a828d",
  "unknown, probably metalloid": "#7a828d",
  "unknown, predicted to be noble gas": "#7a828d",
  "unknown": "#7a828d",
};

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? "#7a828d";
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
