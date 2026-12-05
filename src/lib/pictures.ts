import { coverUrl } from "@/lib/cover";

declare const __PICTURES__: string[];

const files = new Map(__PICTURES__.map((file) => [file.replace(/\.[^.]+$/, ""), `/projects/${file}`]));

// The screenshot of a project, or a cover drawn from its name when there is none
export const pictureUrl = (name: string, language = "") => files.get(name) ?? coverUrl(name, language);
