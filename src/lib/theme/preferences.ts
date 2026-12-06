const STORAGE_KEY = "farol.theme";
const CHANGE_EVENT = "farol-theme";
const DARK_MEDIA_QUERY = "(prefers-color-scheme: dark)";

export const initializeTheme = `
try {
  const preference = localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
  if (preference === "light" || preference === "dark") {
    document.documentElement.dataset.theme = preference;
  }
} catch {}
`;

export function readDarkTheme() {
  const preference = document.documentElement.dataset.theme;
  if (preference === "light" || preference === "dark") {
    return preference === "dark";
  }
  return window.matchMedia(DARK_MEDIA_QUERY).matches;
}

export function writeTheme(preference: "light" | "dark") {
  document.documentElement.dataset.theme = preference;
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {}
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToTheme(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  const media = window.matchMedia(DARK_MEDIA_QUERY);
  media.addEventListener("change", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    media.removeEventListener("change", onChange);
  };
}
