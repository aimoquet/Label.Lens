import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/scan", label: "Scan Product" },
  { to: "/compare", label: "Compare" },
  { to: "/history", label: "History" },
  { to: "/profile", label: "Profile" },
];

const THEME_KEY = "labellens_theme";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-full text-sm font-medium transition-colors ${
      isActive
        ? "bg-chip text-forest dark:text-ivory font-semibold"
        : "text-inkSoft hover:text-ink hover:bg-chip"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group" aria-label="LabelLens home">
          <BrandLogo className="w-9 h-9 sm:w-10 sm:h-10 transition-transform duration-300 group-hover:scale-105" />
          <span className="leading-none">
            <span className="block font-display font-semibold text-xl sm:text-[22px] text-ink tracking-tight">
              Label<span className="italic">Lens</span>
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.24em] text-inkSoft mt-1">
              Ingredient intelligence
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === "/"}>
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="ml-2 inline-flex items-center justify-center w-9 h-9 rounded-full border border-line text-inkSoft hover:text-terracotta hover:border-terracotta transition-colors"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </nav>

        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="p-2 rounded-full border border-line text-inkSoft"
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="p-2 rounded-full text-ink hover:bg-chip"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-line bg-surface px-4 py-3 flex flex-col gap-1 animate-fadeUp">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkClass}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
