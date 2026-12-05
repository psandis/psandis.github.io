import { useCallback, useEffect, useRef, useState } from "react";
import EntranceOverlay from "@/components/EntranceOverlay";
import FloatingHeader from "@/components/FloatingHeader";
import ProjectModal from "@/components/ProjectModal";
import ProjectList from "@/components/ProjectList";
import Showcase, { Spin } from "@/components/Showcase";
import ViewSwitcher, { View } from "@/components/ViewSwitcher";
import Footer from "@/components/Footer";
import TerminalModal, { Dock } from "@/components/terminal/TerminalModal";
import { demoUrl, latestProjects, newestFirst, pickForShuffle } from "@/lib/projects";
import tour from "@/data/tour.json";
import Tour from "@/components/Tour";
import { AnimatePresence } from "framer-motion";
import { Dices, Play } from "lucide-react";
import { GitHubRepo, Project } from "@/types";

// One bright tone per card, taken in turn
const TONES = ["#d6ff3f", "#5cf2e3", "#ff7ac3", "#ffa53d", "#8ab4ff", "#c4a7ff"];

function repoToProject(repo: GitHubRepo): Project {
  const tech: string[] = [];
  if (repo.language) tech.push(repo.language);
  if (repo.topics) {
    repo.topics.filter((t) => t !== tour.pinTopic).slice(0, 5).forEach((t) => {
      if (t.toLowerCase() !== (repo.language || "").toLowerCase()) {
        tech.push(t);
      }
    });
  }

  const homepage = repo.homepage || (repo.has_pages ? `https://psandis.github.io/${repo.name}/` : null);

  return {
    id: repo.id,
    title: repo.name,
    description: repo.description || "No description provided.",
    tech: tech.length > 0 ? tech : ["Code"],
    github: repo.html_url,
    homepage,
    demo: demoUrl(repo.name, homepage),
    color: "", // filled after mount from CSS vars
    updatedAt: repo.pushed_at,
    pinned: repo.topics?.includes(tour.pinTopic),
  };
}

export default function Index() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [view, setView] = useState<View>("orbit");
  const [tone, setTone] = useState("#2b3a67");
  const showTone = useCallback((project: Project) => setTone(project.color), []);
  const closeTerminal = useCallback(() => setTerminalOpen(false), []);
  const [touring, setTouring] = useState(false);
  const closeTour = useCallback(() => setTouring(false), []);
  const startTour = useCallback(() => {
    setTerminalOpen(false);
    setTouring(true);
  }, []);
  const [dock, setDock] = useState<Dock>("center");
  const [spin, setSpin] = useState<Spin | null>(null);
  const landing = useRef<{ project: Project; done: (project: Project) => void } | null>(null);

  // Small screens have no room beside the cards, so the terminal steps aside there
  const makeRoom = useCallback(() => {
    if (!window.matchMedia("(min-width: 901px)").matches) setTerminalOpen(false);
    else setDock((current) => (current === "center" ? "right" : current));
  }, []);

  const showView = useCallback((name: View) => {
    makeRoom();
    setView(name);
  }, [makeRoom]);

  const shuffle = useCallback(() => {
    const index = pickForShuffle(projects);
    if (index < 0) return Promise.reject(new Error("no projects"));
    setView((current) => (current === "list" ? "orbit" : current));
    setSpin({ id: Date.now(), index });
    return new Promise<Project>((done) => { landing.current = { project: projects[index], done }; });
  }, [projects]);

  const shuffleFromTerminal = useCallback(() => {
    makeRoom();
    return shuffle();
  }, [makeRoom, shuffle]);

  const spun = useCallback(() => {
    setSpin(null);
    landing.current?.done(landing.current.project);
    landing.current = null;
  }, []);

  // The list has no wheel: a spin that was under way ends at once
  useEffect(() => {
    if (view === "list" && spin) spun();
  }, [view, spin, spun]);

  // The page narrows or shortens beside a docked terminal
  useEffect(() => {
    document.documentElement.dataset.dock = terminalOpen ? dock : "center";
  }, [terminalOpen, dock]);

  const showProject = useCallback((project: Project) => {
    setTerminalOpen(false);
    setSelectedProject(project);
  }, []);

  // Command or Control with K opens the terminal from anywhere
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setTerminalOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(
          "https://api.github.com/users/psandis/repos?sort=pushed&per_page=100"
        );
        if (!res.ok) throw new Error("Unable to fetch repositories");
        const data: GitHubRepo[] = await res.json();
        const repos = Array.isArray(data) ? data : [];
        setProjects(newestFirst(repos.map(repoToProject)).map((project, i) => ({
          ...project,
          color: TONES[i % TONES.length],
        })));
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);


  const ready = !loading && !error && projects.length > 0;

  return (
    <>
      <EntranceOverlay />
      <FloatingHeader onTerminalOpen={() => setTerminalOpen(true)} />

      <main className="page" style={{ "--glow": view === "list" ? "#2b3a67" : tone } as React.CSSProperties}>
        <div className="intro">
          <div>
            <h1>I lead teams. <em>I never stopped building.</em></h1>
            <p>Things I build. Feel free to try them out.</p>
          </div>
          <div className="intro-tools">
            <button type="button" className="play-tour" onClick={startTour} disabled={!ready} aria-label="Play tour"><Play /><span>Play tour</span></button>
            <button type="button" className="play-tour shuffle" onClick={() => { shuffle().catch(() => {}); }} disabled={!ready || Boolean(spin)} aria-label="Shuffle"><Dices /><span>Shuffle</span></button>
            <ViewSwitcher view={view} onChange={setView} />
          </div>
        </div>

        {loading && <p className="m-auto text-muted-foreground animate-pulse">Loading projects…</p>}
        {error && <p className="m-auto text-red-300">Failed to load projects. {error}</p>}
        {ready && view !== "list" && (
          <Showcase key={view} projects={projects} stack={view === "stack"} paused={Boolean(selectedProject) || terminalOpen || touring} onSelect={setSelectedProject} onActive={showTone} spin={spin} onSpun={spun} />
        )}
        {ready && view === "list" && <ProjectList projects={projects} onSelect={setSelectedProject} />}
      </main>

      <AnimatePresence>
        {touring && <Tour projects={latestProjects(projects)} onClose={closeTour} onShow={(project) => { setTouring(false); setSelectedProject(project); }} />}
      </AnimatePresence>
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <TerminalModal open={terminalOpen} projects={projects} onClose={closeTerminal} onShow={showProject} onTour={startTour} onShuffle={shuffleFromTerminal} onView={showView} dock={dock} onDock={setDock} />
      <Footer />
    </>
  );
}
