import tour from "@/data/tour.json";
import { Project } from "@/types";

const SITE = "https://psandis.github.io/";
// This site and the profile page: they change often and are not projects to show off
const OWN_PAGES = ["psandis.github.io", "psandis"];

// The address where a project can be tried in the browser, or null. A link to its code or
// package page is not a demo, and neither is this site itself.
export function demoUrl(name: string, homepage: string | null): string | null {
  if (!homepage || name === "psandis.github.io") return null;
  return /^https?:\/\/(www\.)?(github\.com|npmjs\.com)\//.test(homepage) ? null : homepage;
}

const isOwnPage = (project: Project) => OWN_PAGES.includes(project.title);

// The project that GitHub has most recently received work for comes first. Nothing is listed
// by hand: the order follows the repositories. One that has the pinning topic on GitHub is
// placed before the others.
export function newestFirst(projects: Project[]): Project[] {
  return [...projects].sort(
    (a, b) =>
      Number(isOwnPage(a)) - Number(isOwnPage(b)) ||
      Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) ||
      b.updatedAt.localeCompare(a.updatedAt),
  );
}

// The newest few, for the tour and the top of the terminal's list
export const latestProjects = (projects: Project[]) =>
  newestFirst(projects)
    .filter((project) => !isOwnPage(project))
    .slice(0, tour.latest);

export const isSite = (url: string) => url.startsWith(SITE);

const CHARACTER_PIXELS = 8.5;
const FIXED_COLUMNS = 43;

const cut = (text: string, length: number) => (text.length > length ? `${text.slice(0, length - 1)}…` : text);

export interface TerminalLine {
  text: string;
  // A command that clicking the line runs
  run?: string;
}

// The terminal's list: the newest projects first, one line each. A description is added,
// cut to fit, only when the window is wide enough for it.
export function projectLines(projects: Project[], width: number): TerminalLine[] {
  const room = Math.floor((width - 48) / CHARACTER_PIXELS) - FIXED_COLUMNS;
  const line = (project: Project): TerminalLine => {
    const start = `  ${cut(project.title, 23).padEnd(23)} ${cut(project.tech[0] ?? "", 10).padEnd(10)} ${project.demo ? "demo" : "    "}`;
    const text = room >= 14 ? `${start}  ${cut(project.description, room)}` : start.trimEnd();
    return { text, run: `open ${project.title}` };
  };
  const latest = latestProjects(projects);
  const others = projects.filter((project) => !latest.includes(project));
  const demos = projects.filter((project) => project.demo).length;
  return [
    { text: "Latest:" }, ...latest.map(line), { text: "" },
    { text: "More:" }, ...others.map(line), { text: "" },
    { text: `  ${projects.length} projects, ${demos} with a live demo. Click one, or type open <name>.` },
  ];
}

// A random project for the shuffle. The newest ones are in sight already, so it picks
// among the others when there are any. Returns its place in the list, or -1.
export function pickForShuffle(projects: Project[], random = Math.random): number {
  const latest = latestProjects(projects);
  const all = projects.map((project, index) => ({ project, index }));
  const others = all.filter(({ project }) => !latest.includes(project));
  const pool = others.length ? others : all;
  return pool.length ? pool[Math.floor(random() * pool.length)].index : -1;
}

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
