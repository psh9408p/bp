"use client";

import { useSyncExternalStore } from "react";
import { themeStorageKey } from "./theme";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function isDarkTheme() {
  return document.documentElement.dataset.theme === "dark";
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDarkTheme, () => false);

  function toggleTheme() {
    const nextTheme = isDarkTheme() ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // The theme still applies for the current page when storage is unavailable.
    }
  }

  return (
    <button type="button" className="theme-toggle" aria-label="다크 모드" aria-pressed={dark} onClick={toggleTheme}>
      <span className="theme-toggle-moon" aria-hidden="true">☾</span>
      <span className="theme-toggle-sun" aria-hidden="true">☀︎</span>
    </button>
  );
}
