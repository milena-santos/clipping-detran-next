import { describe, expect, it } from "vitest";

import {
  MENTION_LANES,
  MENTION_OPTIONS,
  SUMMARY_OPTIONS,
} from "@/lib/articles/filters";

describe("filter option catalogs", () => {
  it("exposes mention and summary choices", () => {
    expect(MENTION_OPTIONS.map((item) => item.value)).toContain("all");
    expect(SUMMARY_OPTIONS.map((item) => item.value)).toContain("completed");
    expect(MENTION_LANES).toHaveLength(3);
  });
});
