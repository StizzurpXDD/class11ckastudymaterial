export type SubjectId = "physics" | "chemistry" | "biology" | "english";

export interface SubjectConfig {
  id: SubjectId;
  name: string;
  tagline: string;
  description: string;
  folderPath: string;
  accentLight: string;
  accentDark: string;
  softBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  hoverGlowClass: string;
  badgeClass: string;
  ringClass: string;
  indexLabel: string;
}

export const SUBJECTS: SubjectConfig[] = [
  {
    id: "physics",
    name: "Physics",
    tagline: "Mechanics, Optics & Waves",
    description: "Derivations, formula sheets, interactive simulations, and problem walkthroughs.",
    folderPath: "materials/physics",
    accentLight: "#2563EB",
    accentDark: "#60A5FA",
    softBgClass: "bg-blue-500/10 dark:bg-blue-400/12",
    accentTextClass: "text-blue-600 dark:text-blue-400",
    accentBorderClass: "hover:border-blue-500/40 dark:hover:border-blue-400/40",
    hoverGlowClass: "from-blue-500/12 via-indigo-500/6 to-transparent",
    badgeClass: "bg-blue-500/10 text-blue-700 dark:bg-blue-400/12 dark:text-blue-300",
    ringClass: "focus-visible:ring-blue-500/40",
    indexLabel: "01",
  },
  {
    id: "chemistry",
    name: "Chemistry",
    tagline: "Organic, Inorganic & Physical",
    description: "Reaction maps, periodic trends, mechanisms, and quick revision sheets.",
    folderPath: "materials/chemistry",
    accentLight: "#0D9488",
    accentDark: "#2DD4BF",
    softBgClass: "bg-teal-500/10 dark:bg-teal-400/12",
    accentTextClass: "text-teal-600 dark:text-teal-400",
    accentBorderClass: "hover:border-teal-500/40 dark:hover:border-teal-400/40",
    hoverGlowClass: "from-teal-500/12 via-emerald-500/6 to-transparent",
    badgeClass: "bg-teal-500/10 text-teal-700 dark:bg-teal-400/12 dark:text-teal-300",
    ringClass: "focus-visible:ring-teal-500/40",
    indexLabel: "02",
  },
  {
    id: "biology",
    name: "Biology",
    tagline: "Cells, Genetics & Physiology",
    description: "Labeled diagrams, pathway summaries, cycles, and high-yield flashcards.",
    folderPath: "materials/biology",
    accentLight: "#16A34A",
    accentDark: "#4ADE80",
    softBgClass: "bg-emerald-500/10 dark:bg-emerald-400/12",
    accentTextClass: "text-emerald-600 dark:text-emerald-400",
    accentBorderClass: "hover:border-emerald-500/40 dark:hover:border-emerald-400/40",
    hoverGlowClass: "from-emerald-500/12 via-green-500/6 to-transparent",
    badgeClass: "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-300",
    ringClass: "focus-visible:ring-emerald-500/40",
    indexLabel: "03",
  },
  {
    id: "english",
    name: "English",
    tagline: "Literature, Grammar & Essays",
    description: "Annotated passages, literary devices, writing guides, and vocabulary packs.",
    folderPath: "materials/english",
    accentLight: "#C2410C",
    accentDark: "#FB923C",
    softBgClass: "bg-orange-500/10 dark:bg-orange-400/12",
    accentTextClass: "text-orange-600 dark:text-orange-400",
    accentBorderClass: "hover:border-orange-500/40 dark:hover:border-orange-400/40",
    hoverGlowClass: "from-orange-500/12 via-amber-500/6 to-transparent",
    badgeClass: "bg-orange-500/10 text-orange-700 dark:bg-orange-400/12 dark:text-orange-300",
    ringClass: "focus-visible:ring-orange-500/40",
    indexLabel: "04",
  },
];

export const SUBJECT_MAP: Record<SubjectId, SubjectConfig> = {
  physics: SUBJECTS[0],
  chemistry: SUBJECTS[1],
  biology: SUBJECTS[2],
  english: SUBJECTS[3],
};

export function isSubjectId(value: string): value is SubjectId {
  return value === "physics" || value === "chemistry" || value === "biology" || value === "english";
}
