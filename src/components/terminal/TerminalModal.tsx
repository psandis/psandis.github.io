import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { View } from "@/components/ViewSwitcher";
import { Project } from "@/types";
import Terminal from "./Terminal";

export type Dock = "center" | "right" | "bottom";

export interface TerminalActions {
  onClose: () => void;
  onShow: (project: Project) => void;
  onTour: () => void;
  onShuffle: () => Promise<Project>;
  onView: (view: View) => void;
  dock: Dock;
  onDock: (dock: Dock) => void;
}

interface TerminalModalProps extends TerminalActions {
  open: boolean;
  projects: Project[];
}

export default function TerminalModal({ open, ...terminal }: TerminalModalProps) {
  const { onClose, dock } = terminal;

  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        // Docked, the backdrop disappears and the page beside the terminal stays usable
        <motion.div className={`term-backdrop dock-${dock}`} onClick={dock === "center" ? onClose : undefined} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <motion.div className="term-lift" initial={{ y: 40, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 24, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            <Terminal {...terminal} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
