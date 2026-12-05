import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiRequest } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";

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

describe("apiRequest", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL = "http://api.test";
    Object.defineProperty(window, "localStorage", {
      value: memoryStorage(),
      configurable: true,
    });
    Object.defineProperty(window, "sessionStorage", {
      value: memoryStorage(),
      configurable: true,
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { "content-type": "application/json" },
          }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_API_URL;
  });

  it("sends JSON and returns the body", async () => {
    const body = await apiRequest<{ ok: boolean }>("/api/v1/x/", {
      method: "POST",
      body: { a: 1 },
      token: "abc",
    });
    expect(body).toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledWith(
      "http://api.test/api/v1/x/",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Token abc",
          "Content-Type": "application/json",
        }),
      }),
    );
  });

  it("throws ApiError on failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ detail: "no" }), {
            status: 400,
            headers: { "content-type": "application/json" },
          }),
      ),
    );
    await expect(
      apiRequest("/api/v1/x/", { token: null }),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it("returns null for 204", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 204 })),
    );
    await expect(apiRequest("/api/v1/x/", { token: null })).resolves.toBeNull();
  });

  it("returns plain text when response is not JSON", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response("plain", {
            status: 200,
            headers: { "content-type": "text/plain" },
          }),
      ),
    );
    await expect(
      apiRequest<string>("/api/v1/x/", { token: null }),
    ).resolves.toBe("plain");
  });

  it("reads token from storage when not passed", async () => {
    window.localStorage.setItem("clipping.token", "stored");
    await apiRequest("/api/v1/x/");
    expect(fetch).toHaveBeenCalledWith(
      "http://api.test/api/v1/x/",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Token stored" }),
      }),
    );
    window.localStorage.removeItem("clipping.token");
  });
});
