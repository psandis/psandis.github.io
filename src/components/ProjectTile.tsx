import { PointerEvent, useState } from "react";
import { projectCover } from "@/lib/cover";
import { Project } from "@/types";

export function ProjectImage({ project }: { project: Project }) {
  const [step, setStep] = useState(0);
  const source = step === 0 ? `/projects/${project.title}.png`
    : step === 1 ? `/projects/${project.title}.jpg`
      : projectCover(project.title, project.tech[0]).toDataURL();
  return <img src={source} alt="" draggable={false} loading="lazy" onError={() => setStep((value) => Math.min(value + 1, 2))} />;
}

// The card leans towards the pointer and a patch of light follows it
function lean(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const element = event.currentTarget;
  const box = element.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  element.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
  element.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
  element.style.setProperty("--mx", `${x * 100}%`);
  element.style.setProperty("--my", `${y * 100}%`);
}

function rest(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--rx", "0deg");
  event.currentTarget.style.setProperty("--ry", "0deg");
}

interface ProjectTileProps {
  project: Project;
  number: number;
  wide?: boolean;
  active?: boolean;
  onClick: () => void;
}

export default function ProjectTile({ project, number, wide = false, active = false, onClick }: ProjectTileProps) {
  return (
    <button
      type="button"
      className={`tile${wide ? " wide" : ""}${active ? " active" : ""}`}
      style={{ "--tone": project.color } as React.CSSProperties}
      onPointerMove={lean}
      onPointerLeave={rest}
      onClick={onClick}
      aria-label={project.title}
    >
      <span className="tile-picture">
        <ProjectImage project={project} />
      </span>
      <span className="tile-body">
        <span className="tile-number">{String(number).padStart(2, "0")}</span>
        <span className="tile-name">{project.title}</span>
        <span className="tile-text">{project.description}</span>
        <span className="tile-tech">{project.tech.slice(0, 3).join(" · ")}</span>
      </span>
      {project.demo && <span className="tile-demo">Live demo</span>}
      <span className="tile-light" aria-hidden="true" />
    </button>
  );
}
