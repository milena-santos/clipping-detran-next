"use client";

import { useSyncExternalStore } from "react";
import {
  readDarkTheme,
  subscribeToTheme,
  writeTheme,
} from "@/lib/theme/preferences";

function defaultDarkTheme() {
  return false;
}

export function ThemeSwitch() {
  const dark = useSyncExternalStore(
    subscribeToTheme,
    readDarkTheme,
    defaultDarkTheme,
  );

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={() => writeTheme(dark ? "light" : "dark")}
      className="group flex w-full items-center justify-between gap-3 border-y border-border px-3 py-2 text-left text-sm text-text hover:bg-surface-2"
    >
      Modo escuro
      <span
        aria-hidden="true"
        className="flex h-5 w-9 shrink-0 items-center rounded-full border border-border bg-surface-2 group-aria-checked:border-accent group-aria-checked:bg-primary"
      >
        <span className="ml-0.5 size-3.5 rounded-full bg-text-muted motion-safe:transition-transform group-aria-checked:translate-x-4 group-aria-checked:bg-accent-fg" />
      </span>
    </button>
  );
}
