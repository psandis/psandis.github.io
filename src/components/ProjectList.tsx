import { useState } from "react";
import ProjectTile from "@/components/ProjectTile";
import { Project } from "@/types";

export default function ProjectList({ projects, onSelect }: { projects: Project[]; onSelect: (project: Project) => void }) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = projects.filter((project) => {
    const all = `${project.title} ${project.description} ${project.tech.join(" ")} ${project.demo ? "demo" : ""}`.toLowerCase();
    return words.every((word) => all.includes(word));
  });

  return (
    <div className="list">
      <input type="search" className="list-search" placeholder="Search projects, for example: cli, java, demo" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search projects" />
      <div className="grid">
        {found.map((project, index) => (
          <div key={project.id} className="grid-item" style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}>
            <ProjectTile project={project} number={projects.indexOf(project) + 1} onClick={() => onSelect(project)} />
          </div>
        ))}
      </div>
      {found.length === 0 && <p className="list-empty">Nothing matches. Try one word.</p>}
    </div>
  );
}
