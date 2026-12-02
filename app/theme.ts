export const themeStorageKey = "devlog-theme";

export const initializeThemeScript = `
try {
  if (localStorage.getItem(${JSON.stringify(themeStorageKey)}) === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
} catch {}
`;
