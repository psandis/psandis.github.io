import tour from "@/data/tour.json";
import { coverUrl } from "@/lib/cover";
import { Project } from "@/types";

declare const __PICTURES__: string[];
declare const __SLIDES__: string[];

const byName = (folder: string, list: string[]) => new Map(list.map((file) => [file.replace(/\.[^.]+$/, ""), `/${folder}/${file}`]));
const files = byName("projects", __PICTURES__);
const large = byName("slides", __SLIDES__);

// The screenshot a repository carries itself, in the agreed place
export const repositoryPicture = (project: Project) =>
  `${project.github.replace("https://github.com/", "https://raw.githubusercontent.com/")}/HEAD/${tour.pictureInRepository}`;

// Where a picture of a project may be found, the best first: one put on this site, then the
// repository's own, and last a cover drawn from the name, which is always there
export function pictureSources(project: Project, wide = false): string[] {
  const own = (wide ? large.get(project.title) : undefined) ?? files.get(project.title);
  return [own ?? repositoryPicture(project), coverUrl(project.title, project.tech[0])];
}
