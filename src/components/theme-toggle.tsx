import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

export const THEME_STORAGE_KEY = "awpa-theme";

/** Runs before the page paints so the saved (or system) theme applies without a flash. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}if(t==="dark"){document.documentElement.classList.add("dark")}}catch(e){}})();`;

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      // Storage unavailable: the choice still applies for this visit.
    }
  };
  return (
    <Button variant="outline" size="sm" onClick={toggle} aria-label="Toggle dark mode" className="gap-2 bg-card">
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
      <span className="hidden sm:inline dark:hidden">Dark mode</span>
      <span className="hidden dark:sm:inline">Light mode</span>
    </Button>
  );
}
