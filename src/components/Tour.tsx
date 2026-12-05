import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import tour from "@/data/tour.json";
import { pictureUrl, slideUrl } from "@/lib/pictures";
import { Project } from "@/types";

const EASE = [0.16, 1, 0.3, 1] as const;

const slide = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 90 }),
  shown: { opacity: 1, x: 0 },
  leave: (direction: number) => ({ opacity: 0, x: direction * -90 }),
};

const rise = (order: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.15 + order * 0.09, duration: 0.6, ease: EASE },
});

interface TourProps {
  projects: Project[];
  onClose: () => void;
  onShow: (project: Project) => void;
}

// A slideshow of the chosen projects, one at a time, with an ending that offers the way on
export default function Tour({ projects, onClose, onShow }: TourProps) {
  const reduced = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [[index, direction], setPlace] = useState([0, 1]);
  const [playing, setPlaying] = useState(!reduced.current);
  const swipe = useRef<number | null>(null);
  const last = projects.length;
  const project = projects[index] as Project | undefined;

  const move = useCallback((step: number) => {
    setPlace(([current]) => [Math.max(0, Math.min(last, current + step)), Math.sign(step) || 1]);
  }, [last]);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") move(1);
      else if (event.key === "ArrowLeft") move(-1);
      else if (event.key === " ") {
        event.preventDefault();
        setPlaying((value) => !value);
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [move, onClose]);

  const advancing = playing && index < last;

  return (
    <motion.div
      className={`tour${advancing ? "" : " paused"}`}
      role="dialog"
      aria-label="Tour of chosen projects"
      style={{ "--tone": project?.color ?? "#d6ff3f", "--seconds": `${tour.secondsPerSlide}s` } as React.CSSProperties}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onPointerDown={(event) => { swipe.current = event.clientX; }}
      onPointerUp={(event) => {
        const moved = swipe.current === null ? 0 : event.clientX - swipe.current;
        swipe.current = null;
        if (Math.abs(moved) > 60) move(moved < 0 ? 1 : -1);
      }}
    >
      <div className="tour-progress">
        {projects.map((item, step) => (
          <button key={item.id} type="button" aria-label={`Slide ${step + 1}: ${item.title}`} onClick={() => setPlace([step, step > index ? 1 : -1])}>
            {/* The filling bar is also the clock: when it is full, the next slide comes */}
            <i key={`${step}-${index}`} className={step < index ? "done" : step === index ? "running" : ""} onAnimationEnd={() => move(1)} />
          </button>
        ))}
      </div>

      <div className="tour-stage">
        <AnimatePresence mode="popLayout" custom={direction} initial={false}>
          <motion.div key={index} className="tour-slide" custom={direction} variants={slide} initial="enter" animate="shown" exit="leave" transition={{ duration: 0.55, ease: EASE }}>
            {project ? (
              <>
                <div className="tour-picture">
                  <img
                    src={slideUrl(project.title, project.tech[0])}
                    alt=""
                    draggable={false}
                    // The frame takes the picture's own shape, so nothing is cut off
                    onLoad={(event) => { event.currentTarget.parentElement!.style.aspectRatio = `${event.currentTarget.naturalWidth} / ${event.currentTarget.naturalHeight}`; }}
                  />
                </div>
                <div className="tour-words">
                  <motion.span className="tour-number" {...rise(0)}>{String(index + 1).padStart(2, "0")} / {String(last).padStart(2, "0")}</motion.span>
                  <motion.h2 {...rise(1)}>{project.title}</motion.h2>
                  <motion.p {...rise(2)}>{(tour.words as Record<string, string>)[project.title] ?? project.description}</motion.p>
                  <motion.span className="tour-tech" {...rise(3)}>{project.tech.slice(0, 5).join(" · ")}</motion.span>
                  <motion.div className="tour-actions" {...rise(4)} onPointerDown={(event) => event.stopPropagation()}>
                    {project.demo && <a className="pill solid" href={project.demo} target="_blank" rel="noopener noreferrer" onClick={() => setPlaying(false)}>Live demo</a>}
                    <button type="button" className="pill" onClick={() => onShow(project)}>Details</button>
                    <a className="pill" href={project.github} target="_blank" rel="noopener noreferrer" onClick={() => setPlaying(false)}>Source</a>
                  </motion.div>
                </div>
              </>
            ) : (
              <div className="tour-end">
                <motion.h2 {...rise(0)}>Which one next?</motion.h2>
                <motion.div className="tour-choices" {...rise(1)}>
                  {projects.map((item) => (
                    <button key={item.id} type="button" onClick={() => onShow(item)}>
                      <img src={pictureUrl(item.title, item.tech[0])} alt="" />
                      <span>{item.title}</span>
                    </button>
                  ))}
                </motion.div>
                <motion.div className="tour-actions" {...rise(2)}>
                  <button type="button" className="pill solid" onClick={() => setPlace([0, -1])}>Play again</button>
                  <button type="button" className="pill" onClick={onClose}>All projects</button>
                  <a className="pill" href="https://www.linkedin.com/in/petrisandholm/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                </motion.div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="tour-controls" onPointerDown={(event) => event.stopPropagation()}>
        <button type="button" className="round" aria-label="Previous slide" disabled={index === 0} onClick={() => move(-1)}><ArrowLeft /></button>
        <button type="button" className="round" aria-label={playing ? "Pause" : "Play"} disabled={index === last} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</button>
        <button type="button" className="round" aria-label="Next slide" disabled={index === last} onClick={() => move(1)}><ArrowRight /></button>
        <span><kbd>Space</kbd> pause <kbd>← →</kbd> move <kbd>Esc</kbd> close</span>
        <button type="button" className="pill" onClick={onClose}><X /> Close</button>
      </div>
    </motion.div>
  );
}
