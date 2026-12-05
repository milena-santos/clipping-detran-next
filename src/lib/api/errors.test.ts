import { describe, expect, it } from "vitest";

import { ApiError } from "@/lib/api/errors";

describe("ApiError", () => {
  it("keeps status and body", () => {
    const error = new ApiError(404, { detail: "missing" });
    expect(error.status).toBe(404);
    expect(error.body).toEqual({ detail: "missing" });
    expect(error.name).toBe("ApiError");
    expect(error.message).toContain("404");
  });
});
