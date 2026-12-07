import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight, Menu, TerminalSquare, X } from "lucide-react";

const navLinks = [
  { href: "https://drive.google.com/file/d/1UGbcaKL4SFnuPvYjVf5VWXhxFCxWb2lU/view?usp=drive_link", label: "Resume" },
  { href: "https://github.com/psandis", label: "GitHub" },
  { href: "https://www.linkedin.com/in/petrisandholm/", label: "LinkedIn" },
];

export default function FloatingHeader({ onTerminalOpen }: { onTerminalOpen?: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.header
      className="site-header"
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      <a href="/" className="brand">
        <img src="/ps-logo.png" alt="" />
        <span>Petri Sandholm</span>
      </a>

      <nav className="nav-desktop" aria-label="Main">
        {navLinks.map(({ href, label }, i) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="nav-link">
            <small>0{i + 1}</small>
            {label}
            <ArrowUpRight aria-hidden="true" />
          </a>
        ))}
        <button type="button" onClick={onTerminalOpen} className="nav-terminal">
          <TerminalSquare aria-hidden="true" />
          Terminal
          <kbd>{/Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K"}</kbd>
        </button>
      </nav>

      <button type="button" className="nav-toggle" aria-label="Menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <X /> : <Menu />}
      </button>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="nav-mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <button type="button" className="nav-terminal" onClick={() => { setMenuOpen(false); onTerminalOpen?.(); }}>
              <TerminalSquare aria-hidden="true" />
              Terminal
            </button>
            {navLinks.map(({ href, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="nav-link" onClick={() => setMenuOpen(false)}>
                {label}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
