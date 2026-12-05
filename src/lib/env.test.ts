import { afterEach, describe, expect, it } from "vitest";

import { apiBaseUrl } from "@/lib/env";

describe("apiBaseUrl", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_API_URL;
  });

  it("returns the configured URL without trailing slash", () => {
    process.env.NEXT_PUBLIC_API_URL = "http://example.com/api/";
    expect(apiBaseUrl()).toBe("http://example.com/api");
  });

  it("throws when missing", () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    expect(() => apiBaseUrl()).toThrow("NEXT_PUBLIC_API_URL is not set");
  });
});
