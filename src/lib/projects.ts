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
  const rank = (project: Project) => {
    const position = featured.indexOf(project.title);
    return position === -1 ? featured.length : position;
  };
  return [...projects].sort((a, b) => rank(a) - rank(b));
}

export const isSite = (url: string) => url.startsWith(SITE);
