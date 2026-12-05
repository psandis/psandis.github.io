import { motion } from "framer-motion";

export const VIEWS = ["orbit", "stack", "list"] as const;
export type View = (typeof VIEWS)[number];

export default function ViewSwitcher({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div className="switcher" role="group" aria-label="View">
      {VIEWS.map((name) => (
        <button key={name} type="button" aria-pressed={view === name} onClick={() => onChange(name)}>
          {view === name && <motion.span layoutId="switch" className="switch-mark" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span>{name}</span>
        </button>
      ))}
    </div>
  );
}
