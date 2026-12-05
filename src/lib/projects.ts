import featured from "@/data/featured.json";
import { Project } from "@/types";

const SITE = "https://psandis.github.io/";

// The address where a project can be tried in the browser, or null. A link to its code or
// package page is not a demo, and neither is this site itself.
export function demoUrl(name: string, homepage: string | null): string | null {
  if (!homepage || name === "psandis.github.io") return null;
  return /^https?:\/\/(www\.)?(github\.com|npmjs\.com)\//.test(homepage) ? null : homepage;
}

// The chosen projects first, in their order, then the rest as they came
export function featuredFirst(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => featuredRank(a.title) - featuredRank(b.title));
}

// The place of a chosen project, or a number after them all
export function featuredRank(name: string): number {
  const position = featured.indexOf(name);
  return position === -1 ? featured.length : position;
}

export const isSite = (url: string) => url.startsWith(SITE);

const CHARACTER_PIXELS = 8.5;
const FIXED_COLUMNS = 43;

const cut = (text: string, length: number) => (text.length > length ? `${text.slice(0, length - 1)}…` : text);

export interface TerminalLine {
  text: string;
  // A command that clicking the line runs
  run?: string;
}

// The terminal's list: the chosen projects first, one line each. A description is added,
// cut to fit, only when the window is wide enough for it.
export function projectLines(projects: Project[], width: number): TerminalLine[] {
  const room = Math.floor((width - 48) / CHARACTER_PIXELS) - FIXED_COLUMNS;
  const line = (project: Project): TerminalLine => {
    const start = `  ${cut(project.title, 23).padEnd(23)} ${cut(project.tech[0] ?? "", 10).padEnd(10)} ${project.demo ? "demo" : "    "}`;
    const text = room >= 14 ? `${start}  ${cut(project.description, room)}` : start.trimEnd();
    return { text, run: `open ${project.title}` };
  };
  const chosen = projects.filter((project) => featuredRank(project.title) < featured.length);
  const others = projects.filter((project) => !chosen.includes(project));
  const demos = projects.filter((project) => project.demo).length;
  return [
    { text: "Featured:" }, ...chosen.map(line), { text: "" },
    { text: "More:" }, ...others.map(line), { text: "" },
    { text: `  ${projects.length} projects, ${demos} with a live demo. Click one, or type open <name>.` },
  ];
}

// A random project for the shuffle. The chosen ones are in sight already, so it picks
// among the others when there are any. Returns its place in the list, or -1.
export function pickForShuffle(projects: Project[], random = Math.random): number {
  const others = projects.map((project, index) => ({ project, index })).filter(({ project }) => featuredRank(project.title) >= featured.length);
  const pool = others.length ? others : projects.map((project, index) => ({ project, index }));
  return pool.length ? pool[Math.floor(random() * pool.length)].index : -1;
}

// The chosen projects, for the tour
export const chosenProjects = (projects: Project[]) => projects.filter((project) => featuredRank(project.title) < featured.length);

// An exact name, or the only project that starts with or contains what was typed
export function findProject(projects: Project[], typed: string): Project | null {
  const exact = projects.find((project) => project.title.toLowerCase() === typed);
  if (exact) return exact;
  for (const test of [(name: string) => name.startsWith(typed), (name: string) => name.includes(typed)]) {
    const found = projects.filter((project) => test(project.title.toLowerCase()));
    if (found.length === 1) return found[0];
    if (found.length > 1) return null;
  }
  return null;
}

// What Tab would write: the whole word when only one fits, otherwise as far as all agree
export function complete(input: string, commands: string[], names: string[]): { value: string; options: string[] } {
  const parts = input.split(" ");
  const last = parts[parts.length - 1].toLowerCase();
  const pool = parts.length === 1 ? commands : ["open", "demo", "info"].includes(parts[0]) ? names : [];
  const options = pool.filter((word) => word.toLowerCase().startsWith(last));
  if (options.length === 0) return { value: input, options: [] };
  let shared = options[0];
  for (const option of options) while (!option.toLowerCase().startsWith(shared.toLowerCase())) shared = shared.slice(0, -1);
  parts[parts.length - 1] = options.length === 1 ? `${options[0]} ` : shared;
  return { value: parts.join(" "), options: options.length > 1 ? options : [] };
}
