import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, PanelBottom, PanelRight, Square, X } from "lucide-react";
import content from "@/data/terminal.json";
import { complete, findProject, projectLines } from "@/lib/projects";
import { VIEWS, View } from "@/components/ViewSwitcher";
import { Project } from "@/types";
import type { Dock, TerminalActions } from "./TerminalModal";
import "./terminal.css";

interface Line {
  type: "input" | "output" | "error" | "accent" | "skills";
  text: string;
  run?: string;
}

const PROMPT = "visitor@ps ~ $";
const SHORTCUTS = ["tour", "shuffle", "projects", "about", "skills", "contact", "help"];
const COMMANDS = ["about", "clear", "contact", "date", "demo", "exit", "help", "info", "ls", "open", "projects", "resume", "shuffle", "skills", "tour", "view", "whoami"];
const HELP = [
  "  tour            A slideshow of the chosen projects",
  "  shuffle         Spin the cards and stop on a random project",
  "  view <name>     orbit, stack or list",
  "  projects        All projects, chosen ones first",
  "  open <name>     Show a project, for example: open runbook",
  "  demo <name>     Open its live demo, for example: demo skyrelay",
  "  info <name>     Read about it here",
  "  about  whoami   Who I am",
  "  skills          Tech stack and tools",
  "  contact         How to reach me",
  "  resume          Open the resume",
  "  open github     Also: open linkedin, open resume",
  "  clear  exit     Clear or close",
  "",
  "  Tab completes, arrows walk the history, Esc closes.",
];

const output = (...texts: string[]): Line[] => texts.map((text) => ({ type: "output", text }));
const error = (text: string): Line => ({ type: "error", text });

// The groups flow into as many columns as there is room for
function Skills() {
  return (
    <div className="skills">
      {content.skills.map((group) => (
        <section key={group.title}>
          <h3>{group.title}</h3>
          {group.items.map((skill) => (
            <div key={skill.name} className="skill" title={content.levels[skill.level - 1]}>
              <span>{skill.name}</span>
              <span className="skill-meter" role="img" aria-label={content.levels[skill.level - 1]}>
                {content.levels.map((level, step) => <i key={level} className={step < skill.level ? "on" : ""} />)}
              </span>
            </div>
          ))}
        </section>
      ))}
      <p>{[...content.levels].reverse().map((level, index) => `${5 - index} ${level}`).join(" · ")}</p>
    </div>
  );
}

interface TerminalProps extends TerminalActions {
  projects: Project[];
}

const DOCKS: { name: Dock; label: string; icon: typeof Square }[] = [
  { name: "center", label: "In the middle", icon: Square },
  { name: "right", label: "Dock to the right", icon: PanelRight },
  { name: "bottom", label: "Dock to the bottom", icon: PanelBottom },
];

export default function Terminal({ projects, onClose, onShow, onTour, onShuffle, onView, dock, onDock }: TerminalProps) {
  const [lines, setLines] = useState<Line[]>([
    { type: "accent", text: "Hello. This is the keyboard way around the site." },
    ...output('Type "help", or press one of the buttons below. Tab completes names.', ""),
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [step, setStep] = useState(-1);
  const [large, setLarge] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const names = projects.map((project) => project.title);

  // A long answer is read from its start, a short one stays at the bottom
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const echoes = body.querySelectorAll<HTMLElement>(".term-echo");
    const last = echoes[echoes.length - 1];
    body.scrollTop = last ? Math.min(body.scrollHeight - body.clientHeight, last.offsetTop - body.offsetTop - 8) : body.scrollHeight;
  }, [lines]);

  // On a touch screen the keyboard would cover half the view, so it waits to be asked
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, []);

  const visit = (url: string) => window.open(url, "_blank", "noopener,noreferrer");

  function answer(command: string, argument: string): Line[] {
    const links = content.links as Record<string, string>;
    if (command === "help") return output(...HELP);
    if (command === "view") {
      if (!(VIEWS as readonly string[]).includes(argument)) return [error("view: choose orbit, stack or list"), ...VIEWS.map((name): Line => ({ type: "output", text: `  view ${name}`, run: `view ${name}` }))];
      onView(argument as View);
      return output(`Showing the ${argument} view.`);
    }
    if (command === "shuffle") {
      if (!projects.length) return [error("The projects have not loaded.")];
      onShuffle().then((project) => setLines((past) => [
        ...past,
        { type: "accent", text: `→ ${project.title}` },
        ...output(`  ${project.description}`),
        { type: "output", text: `  open ${project.title}`, run: `open ${project.title}` },
        { type: "output", text: "  shuffle again", run: "shuffle" },
        ...output(""),
      ])).catch(() => {});
      return output("Spinning…");
    }
    if (command === "tour") {
      if (!projects.length) return [error("The projects have not loaded.")];
      onTour();
      return output("Starting the tour…");
    }
    if (command === "ls") return output("about/  projects/  skills/  contact/");
    if (command === "whoami") return output(...content.who);
    if (command === "about") return output(...content.about);
    if (command === "skills") return [{ type: "skills", text: "" }];
    if (command === "contact") return output(...content.contact);
    if (command === "date") return output(new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "medium" }));
    if (command === "projects") return projects.length ? projectLines(projects, bodyRef.current?.clientWidth ?? 600).map((line) => ({ type: "output", ...line })) : [error("The projects have not loaded.")];
    if (command === "resume" || (command === "open" && links[argument])) {
      const target = command === "resume" ? "resume" : argument;
      visit(links[target]);
      return output(`Opening ${target}…`);
    }
    if (["open", "demo", "info"].includes(command)) {
      if (!argument) return [error(`${command}: which project? For example: ${command} runbook`)];
      const project = findProject(projects, argument);
      if (!project) {
        const near = names.filter((name) => name.toLowerCase().includes(argument)).slice(0, 8);
        return [error(`${command}: no single project matches '${argument}'`), ...near.map((name): Line => ({ type: "output", text: `  ${name}`, run: `${command} ${name}` }))];
      }
      if (command === "open") {
        onShow(project);
        return output(`Showing ${project.title}…`);
      }
      if (command === "demo") {
        if (!project.demo) return [error(`${project.title} has no live demo.`), { type: "output", text: `  open ${project.title}`, run: `open ${project.title}` }];
        visit(project.demo);
        return output(`Opening the demo of ${project.title}…`);
      }
      return [
        { type: "accent", text: project.title },
        ...output(project.description, project.tech.join(" · "), project.github),
        ...(project.demo ? [{ type: "output", text: `  demo ${project.title}`, run: `demo ${project.title}` } as Line] : []),
      ];
    }
    return [error(`command not found: ${command}`), ...output('Type "help" for the commands.')];
  }

  function run(text: string) {
    const trimmed = text.trim().replace(/\s+/g, " ");
    setInput("");
    setStep(-1);
    if (!trimmed) return;
    setHistory((past) => [trimmed, ...past]);
    const [command, ...rest] = trimmed.toLowerCase().split(" ");
    if (command === "clear") return setLines([]);
    if (command === "exit" || command === "quit") return onClose();
    const reply = answer(command, rest.join(" "));
    setLines((past) => [...past, { type: "input", text: `${PROMPT} ${trimmed}` }, ...reply, { type: "output", text: "" }]);
  }

  function keys(event: React.KeyboardEvent) {
    if (event.key === "Enter") run(input);
    else if (event.key === "Tab") {
      event.preventDefault();
      const { value, options } = complete(input, COMMANDS, names);
      setInput(value);
      if (options.length) setLines((past) => [...past, ...output(`  ${options.slice(0, 12).join("  ")}`)]);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = Math.max(-1, Math.min(history.length - 1, step + (event.key === "ArrowUp" ? 1 : -1)));
      setStep(next);
      setInput(next === -1 ? "" : history[next]);
    }
  }

  return (
    <div className={`term${large && dock === "center" ? " large" : ""}`} role="dialog" aria-label="Terminal" onClick={(event) => event.stopPropagation()}>
      <div className="term-bar">
        <strong>Terminal</strong>
        <span>{projects.length} projects · {projects.filter((project) => project.demo).length} live demos</span>
        <div className="term-docks" role="group" aria-label="Place of the terminal">
          {DOCKS.map(({ name, label, icon: Icon }) => (
            <button key={name} type="button" aria-label={label} title={label} aria-pressed={dock === name} onClick={() => onDock(name)}><Icon /></button>
          ))}
        </div>
        {dock === "center" && (
          <button type="button" className="term-size" aria-label={large ? "Smaller" : "Larger"} onClick={() => setLarge(!large)}>
            {large ? <Minimize2 /> : <Maximize2 />}
          </button>
        )}
        <button type="button" aria-label="Close" onClick={onClose}><X /></button>
      </div>

      <div className="term-body" ref={bodyRef} onClick={() => window.getSelection()?.toString() || inputRef.current?.focus()}>
        {lines.map((line, index) =>
          line.type === "skills" ? (
            <Skills key={index} />
          ) : line.run ? (
            <button key={index} type="button" className="term-line term-link" onClick={(event) => { event.stopPropagation(); run(line.run!); }}>{line.text}</button>
          ) : (
            <div key={index} className={`term-line term-${line.type === "input" ? "echo" : line.type}`}>{line.text || " "}</div>
          ),
        )}
        <label className="term-input">
          <span>{PROMPT}</span>
          <input ref={inputRef} value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={keys} spellCheck={false} autoComplete="off" autoCapitalize="off" enterKeyHint="go" aria-label="Command" />
        </label>
      </div>

      <div className="term-shortcuts">
        {SHORTCUTS.map((command) => (
          <button key={command} type="button" onClick={() => run(command)}>{command}</button>
        ))}
        <span><kbd>Tab</kbd> complete <kbd>↑</kbd> history <kbd>Esc</kbd> close</span>
      </div>
    </div>
  );
}
