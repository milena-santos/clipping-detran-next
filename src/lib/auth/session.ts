"use client";

import { useSyncExternalStore } from "react";
import { authEventName, readToken } from "@/lib/auth/token";

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  const eventName = authEventName();
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(eventName, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(eventName, onStoreChange);
  };
}

function getSnapshot() {
  return readToken();
}

function getServerSnapshot() {
  return undefined;
}

export function useAuthToken() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
