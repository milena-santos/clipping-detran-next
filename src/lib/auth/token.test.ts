import { beforeEach, describe, expect, it } from "vitest";

import {
  authEventName,
  clearToken,
  readToken,
  readUsername,
  writeSession,
} from "@/lib/auth/token";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      if (!map.has(key)) {
        return null;
      }
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

describe("token storage", () => {
  beforeEach(() => {
    Object.defineProperty(window, "localStorage", {
      value: memoryStorage(),
      configurable: true,
    });
    Object.defineProperty(window, "sessionStorage", {
      value: memoryStorage(),
      configurable: true,
    });
  });

  it("writes and reads a remembered session", () => {
    writeSession("tok", "milena", true);
    expect(readToken()).toBe("tok");
    expect(readUsername()).toBe("milena");
    expect(window.localStorage.getItem("clipping.token")).toBe("tok");
    expect(window.sessionStorage.getItem("clipping.token")).toBeNull();
  });

  it("writes a session-only login", () => {
    writeSession("tok", "milena", false);
    expect(readToken()).toBe("tok");
    expect(window.sessionStorage.getItem("clipping.token")).toBe("tok");
    expect(window.localStorage.getItem("clipping.token")).toBeNull();
  });

  it("clears both storages", () => {
    writeSession("tok", "milena", true);
    clearToken();
    expect(readToken()).toBeNull();
    expect(readUsername()).toBeNull();
  });

  it("exposes the auth event name", () => {
    expect(authEventName()).toBe("clipping-auth");
  });

  it("no-ops storage helpers when window is missing", () => {
    const previous = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      value: undefined,
      configurable: true,
    });
    expect(readToken()).toBeNull();
    expect(readUsername()).toBeNull();
    clearToken();
    Object.defineProperty(globalThis, "window", {
      value: previous,
      configurable: true,
    });
  });
});
