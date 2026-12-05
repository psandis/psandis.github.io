import { ImgHTMLAttributes, useState } from "react";
import { pictureSources } from "@/lib/pictures";
import { Project } from "@/types";

interface PictureProps extends ImgHTMLAttributes<HTMLImageElement> {
  project: Project;
  wide?: boolean;
}

function Attempt({ sources, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { sources: string[] }) {
  const [place, setPlace] = useState(0);
  return <img {...rest} src={sources[place]} onError={() => setPlace((now) => Math.min(now + 1, sources.length - 1))} />;
}

// A project's picture. A repository without one answers "not found", and the next is tried.
export default function Picture({ project, wide = false, alt = "", ...rest }: PictureProps) {
  const sources = pictureSources(project, wide);
  return <Attempt key={sources[0]} sources={sources} alt={alt} {...rest} />;
}
