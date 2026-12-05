import { coverUrl } from "@/lib/cover";

declare const __PICTURES__: string[];
declare const __SLIDES__: string[];

const byName = (folder: string, list: string[]) => new Map(list.map((file) => [file.replace(/\.[^.]+$/, ""), `/${folder}/${file}`]));
const files = byName("projects", __PICTURES__);
const large = byName("slides", __SLIDES__);

// The screenshot of a project, or a cover drawn from its name when there is none
export const pictureUrl = (name: string, language = "") => files.get(name) ?? coverUrl(name, language);

// The large picture for the slideshow, or the card's picture when there is none
export const slideUrl = (name: string, language = "") => large.get(name) ?? pictureUrl(name, language);
