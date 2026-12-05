import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";

const SEEN = "intro-seen";
const SHOWN_MS = 2300;
const EASE = [0.16, 1, 0.3, 1] as const;

const wanted = () => !sessionStorage.getItem(SEEN) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The opening: the words rise one by one, a lime wipe uncovers the invitation and the
// curtain lifts. Shown once a visit, and any key or click passes it.
export default function EntranceOverlay() {
  const [open, setOpen] = useState(wanted);
  const close = useCallback(() => {
    sessionStorage.setItem(SEEN, "yes");
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(close, SHOWN_MS);
    window.addEventListener("keydown", close);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", close);
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="intro-curtain" onPointerDown={close} exit={{ y: "-100%" }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}>
          <h2 aria-label="I lead teams. I never stopped building.">
            <span className="intro-line" aria-hidden="true">
              {["I", "lead", "teams."].map((word, index) => (
                <span className="intro-clip" key={word}>
                  <motion.span initial={{ y: "110%", rotate: 6 }} animate={{ y: 0, rotate: 0 }} transition={{ delay: 0.1 + index * 0.13, duration: 0.7, ease: EASE }}>
                    {word}
                  </motion.span>
                </span>
              ))}
            </span>
            <span className="intro-line intro-invite" aria-hidden="true">
              <motion.span className="intro-wipe" initial={{ scaleX: 0, originX: 0 }} animate={{ scaleX: [0, 1, 1, 0], originX: [0, 0, 1, 1] }} transition={{ delay: 0.65, duration: 0.8, times: [0, 0.45, 0.55, 1], ease: "easeInOut" }} />
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.05, duration: 0.01 }}>
                I never stopped building.
              </motion.span>
            </span>
          </h2>
          <motion.div className="intro-bar" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: SHOWN_MS / 1000, ease: "linear" }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
