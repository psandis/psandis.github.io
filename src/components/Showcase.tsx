import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import ProjectTile from "@/components/ProjectTile";
import { Project } from "@/types";

const VISIBLE = 5;
const IDLE_MS = 8000;
const AUTO_MS = 3600;
const SPIN_MS = 3200;

export interface Spin {
  id: number;
  index: number;
}

interface ShowcaseProps {
  projects: Project[];
  stack: boolean;
  paused: boolean;
  onSelect: (project: Project) => void;
  onActive: (project: Project) => void;
  // A request to spin the cards like a wheel and stop on one of them
  spin?: Spin | null;
  onSpun?: () => void;
}

const modulo = (value: number, length: number) => ((value % length) + length) % length;

// Cards on a curve, sideways or as a stack. The position is a fraction, so that dragging
// and gliding are smooth, and it settles on whole cards.
export default function Showcase({ projects, stack, paused, onSelect, onActive, spin, onSpun }: ShowcaseProps) {
  const count = projects.length;
  const reduced = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const position = useRef(reduced.current ? 0 : -5);
  const target = useRef(0);
  const drag = useRef<{ start: number; from: number; last: number; time: number; speed: number } | null>(null);
  const moved = useRef(false);
  const touched = useRef(0);
  const wheel = useRef(0);
  const wheeling = useRef<{ from: number; to: number; began: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [, setFrame] = useState(0);
  const active = modulo(Math.round(position.current), count);

  const go = useCallback((step: number) => {
    wheeling.current = null;
    touched.current = performance.now();
    target.current = Math.round(target.current) + step;
  }, []);

  useEffect(() => {
    let frame = 0;
    let previous = performance.now();
    let automatic = previous;
    // Arriving counts as a touch, so the first card rests before the show starts
    touched.current ||= previous;
    const tick = (now: number) => {
      const seconds = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (!paused && !reduced.current && !drag.current && now - touched.current > IDLE_MS && now - automatic > AUTO_MS) {
        automatic = now;
        target.current = Math.round(target.current) + 1;
      }
      if (wheeling.current) {
        const { from, to, began } = wheeling.current;
        const done = reduced.current ? 1 : Math.max(0, Math.min(1, (now - began) / SPIN_MS));
        // Fast at first, then slower and slower
        position.current = from + (to - from) * (1 - (1 - done) ** 4);
        setFrame((value) => value + 1);
        if (done === 1) {
          wheeling.current = null;
          target.current = to;
          touched.current = now;
          onSpun?.();
        }
      } else if (!drag.current) {
        const next = position.current + (target.current - position.current) * (reduced.current ? 1 : 1 - Math.exp(-seconds * 7));
        if (Math.abs(next - position.current) > 0.0004) {
          position.current = next;
          setFrame((value) => value + 1);
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, onSpun]);

  useEffect(() => {
    if (!spin) return;
    // At least one whole round before stopping on the chosen card
    const from = position.current;
    const start = Math.round(from) + count;
    wheeling.current = { from, to: start + modulo(spin.index - start, count), began: performance.now() };
  }, [spin, count]);

  useEffect(() => onActive(projects[active]), [active, projects, onActive]);

  useEffect(() => {
    if (paused) return;
    const keys = (event: KeyboardEvent) => {
      // The arrows belong to a text field while one is being typed in
      if (event.target instanceof HTMLInputElement) return;
      if (event.key === (stack ? "ArrowDown" : "ArrowRight")) go(1);
      if (event.key === (stack ? "ArrowUp" : "ArrowLeft")) go(-1);
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [go, paused, stack]);

  const spacing = () => {
    const card = stage.current?.querySelector<HTMLElement>(".tile");
    if (!card) return 260;
    return stack ? card.offsetHeight * 0.92 : card.offsetWidth * 0.82;
  };

  const pointerDown = (event: React.PointerEvent) => {
    const start = stack ? event.clientY : event.clientX;
    wheeling.current = null;
    drag.current = { start, from: position.current, last: start, time: performance.now(), speed: 0 };
    moved.current = false;
    touched.current = performance.now();
    const move = (e: PointerEvent) => {
      const state = drag.current;
      if (!state) return;
      const at = stack ? e.clientY : e.clientX;
      const now = performance.now();
      if (Math.abs(at - state.start) > 6) moved.current = true;
      state.speed = (state.last - at) / Math.max(now - state.time, 1);
      state.last = at;
      state.time = now;
      position.current = state.from - (at - state.start) / spacing();
      target.current = position.current;
      setFrame((value) => value + 1);
    };
    const up = () => {
      // A quick flick carries on for a few cards
      const state = drag.current;
      if (state && moved.current) target.current = Math.round(position.current + Math.max(-4, Math.min(4, (state.speed * 220) / spacing())));
      else target.current = Math.round(position.current);
      drag.current = null;
      touched.current = performance.now();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const onWheel = (event: React.WheelEvent) => {
    wheel.current += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(wheel.current) < 50) return;
    go(Math.sign(wheel.current));
    wheel.current = 0;
  };

  const current = projects[active];

  return (
    <div className={`showcase${stack ? " is-stack" : ""}`}>
      <div className="stage" ref={stage} onPointerDown={pointerDown} onWheel={onWheel}>
        {projects.map((project, index) => {
          let offset = modulo(index - position.current + count / 2, count) - count / 2;
          if (count < 3) offset = index - position.current;
          const distance = Math.abs(offset);
          if (distance > VISIBLE) return null;
          const near = Math.max(0, 1 - distance);
          const along = offset * (stack ? 100 : 86) * (1 - Math.min(distance, VISIBLE) * 0.045);
          const turn = Math.max(-46, Math.min(46, offset * (stack ? 16 : -22)));
          const transform = stack
            ? `translate(-50%, -50%) translateY(${along}%) translateZ(${-distance * 150 + near * 60}px) rotateX(${turn}deg)`
            : `translate(-50%, -50%) translateX(${along}%) translateZ(${-distance * 150 + near * 60}px) rotateY(${turn}deg)`;
          return (
            <div
              key={project.id}
              className="slot"
              style={{ transform, zIndex: 100 - Math.round(distance * 10), opacity: Math.min(1, VISIBLE - distance), filter: `brightness(${1 - Math.min(distance, 4) * 0.14})` }}
            >
              <ProjectTile
                project={project}
                number={index + 1}
                wide={stack}
                active={distance < 0.5}
                onClick={() => {
                  if (moved.current) return;
                  if (index === active) onSelect(project);
                  else go(Math.round(offset));
                }}
              />
            </div>
          );
        })}
      </div>

      <div className="caption">
        <button type="button" className="round" aria-label="Previous project" onClick={() => go(-1)}><ArrowLeft /></button>
        <div className="caption-text" aria-live="off">
          {/* A new key replays the entrance, and the text can never lag behind the cards */}
          <div key={current.id} className="caption-in">
            <h2 style={{ color: current.color }}>{current.title}</h2>
            <div className="caption-actions">
              <button type="button" className="pill" onClick={() => onSelect(current)}>Details</button>
              {current.demo && <a className="pill solid" href={current.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}
              <a className="pill" href={current.github} target="_blank" rel="noopener noreferrer">Source</a>
            </div>
          </div>
          <span className="counter">{String(active + 1).padStart(2, "0")} / {count}</span>
        </div>
        <button type="button" className="round" aria-label="Next project" onClick={() => go(1)}><ArrowRight /></button>
      </div>
    </div>
  );
}
