// Visual treatment for periodic-table tiles. Elements are tinted by three broad groups
// (metals / nonmetals / others) so the table reads at a glance. Selected tiles go white.

export type Group = "metal" | "nonmetal" | "other" | "unknown";

export const GROUP_COLORS: Record<Group, string> = {
  metal: "#6ea8ff", // blue
  nonmetal: "#4fd6a0", // green
  other: "#c08cff", // violet: metalloids + noble gases
  unknown: "#7a7a86",
};

const CATEGORY_GROUP: Record<string, Group> = {
  "alkali metal": "metal",
  "alkaline earth metal": "metal",
  "transition metal": "metal",
  "post-transition metal": "metal",
  lanthanide: "metal",
  actinide: "metal",
  "diatomic nonmetal": "nonmetal",
  "polyatomic nonmetal": "nonmetal",
  nonmetal: "nonmetal",
  halogen: "nonmetal",
  metalloid: "other",
  "noble gas": "other",
};

export function elementGroup(category: string): Group {
  return CATEGORY_GROUP[category] ?? "unknown";
}

export function categoryColor(category: string): string {
  return GROUP_COLORS[elementGroup(category)];
}

// Legend entries, in display order (key is a Group, labels live in i18n).
export const LEGEND: { key: Group }[] = [
  { key: "metal" },
  { key: "nonmetal" },
  { key: "other" },
  { key: "unknown" },
];
