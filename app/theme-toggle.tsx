"use client";

import { type MouseEvent, useSyncExternalStore } from "react";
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

  function applyTheme(nextTheme: "dark" | "light") {
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem(themeStorageKey, nextTheme);
    } catch {
      // The theme still applies for the current page when storage is unavailable.
    }
  }

  async function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    if (root.hasAttribute("data-theme-reveal")) return;

    const nextTheme = isDarkTheme() ? "light" : "dark";
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyTheme(nextTheme);
      return;
    }

    const button = event.currentTarget.getBoundingClientRect();
    const x = button.left + button.width / 2;
    const y = button.top + button.height / 2;
    const radius = Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)));
    const properties = { "--reveal-x": x, "--reveal-y": y, "--reveal-radius": radius };
    for (const [name, value] of Object.entries(properties)) root.style.setProperty(name, `${value}px`);
    root.setAttribute("data-theme-reveal", "");

    try {
      await document.startViewTransition(() => applyTheme(nextTheme)).finished;
    } finally {
      root.removeAttribute("data-theme-reveal");
      for (const name of Object.keys(properties)) root.style.removeProperty(name);
    }
  }

  return (
    <button type="button" className="theme-toggle" aria-label="다크 모드" aria-pressed={dark} onClick={toggleTheme}>
      <span className="theme-toggle-moon" aria-hidden="true">☾</span>
      <span className="theme-toggle-sun" aria-hidden="true">☀︎</span>
    </button>
  );
}
