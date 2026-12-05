import featured from "@/data/featured.json";
import { GitHubRepo, Project } from "@/types";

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

const CHARACTER_PIXELS = 8;
const FIXED_COLUMNS = 43;

const cut = (text: string, length: number) => (text.length > length ? `${text.slice(0, length - 1)}…` : text);

// The terminal's list: the chosen projects first, one line each. A description is added,
// cut to fit, only when the window is wide enough for it.
export function projectLines(repos: GitHubRepo[], width: number): string[] {
  const room = Math.floor((width - 40) / CHARACTER_PIXELS) - FIXED_COLUMNS;
  const line = (repo: GitHubRepo) => {
    const demo = demoUrl(repo.name, repo.homepage || (repo.has_pages ? `${SITE}${repo.name}/` : null));
    const start = `  ${cut(repo.name, 23).padEnd(23)} ${cut(repo.language ?? "", 10).padEnd(10)} ${demo ? "demo" : "    "}`;
    return room >= 14 && repo.description ? `${start}  ${cut(repo.description, room)}` : start.trimEnd();
  };
  const sorted = [...repos].sort((a, b) => featuredRank(a.name) - featuredRank(b.name));
  const chosen = sorted.filter((repo) => featuredRank(repo.name) < featured.length);
  const others = sorted.slice(chosen.length);
  return ["", "Featured:", ...chosen.map(line), "", "More:", ...others.map(line), "", `  ${repos.length} repositories`, ""];
}
