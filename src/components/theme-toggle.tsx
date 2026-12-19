"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggleTheme() {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    setIsDark(nextDark);
    try {
      localStorage.setItem("study-vault-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage failures in restricted webviews.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={mounted && isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={mounted && isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-muted)] shadow-xs transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-[16px] w-[16px]" strokeWidth={1.9} />
        ) : (
          <Moon className="h-[16px] w-[16px]" strokeWidth={1.9} />
        )
      ) : (
        <span className="h-[16px] w-[16px]" aria-hidden="true" />
      )}
    </button>
  );
}
