const TOKEN_KEY = "clipping.token";
const USER_KEY = "clipping.username";
const AUTH_EVENT = "clipping-auth";

function readFromStorages(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
}

export function readToken(): string | null {
  return readFromStorages(TOKEN_KEY);
}

export function readUsername(): string | null {
  return readFromStorages(USER_KEY);
}

export function writeSession(
  token: string,
  username: string,
  remember: boolean,
): void {
  const keep = remember ? window.localStorage : window.sessionStorage;
  const drop = remember ? window.sessionStorage : window.localStorage;
  drop.removeItem(TOKEN_KEY);
  drop.removeItem(USER_KEY);
  keep.setItem(TOKEN_KEY, token);
  keep.setItem(USER_KEY, username);
  notifyAuthChanged();
}

export function clearToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.sessionStorage.removeItem(TOKEN_KEY);
  window.sessionStorage.removeItem(USER_KEY);
  notifyAuthChanged();
}

export function notifyAuthChanged() {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export function authEventName() {
  return AUTH_EVENT;
}
