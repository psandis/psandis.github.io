import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { Project } from "@/types";
import Terminal from "./Terminal";

interface TerminalModalProps {
  open: boolean;
  projects: Project[];
  onClose: () => void;
  onShow: (project: Project) => void;
  onTour: () => void;
}

export default function TerminalModal({ open, projects, onClose, onShow, onTour }: TerminalModalProps) {
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="term-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div className="term-lift" initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 24, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            <Terminal projects={projects} onClose={onClose} onShow={onShow} onTour={onTour} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
