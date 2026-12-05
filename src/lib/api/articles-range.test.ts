import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  emptyMentionBoard,
  listArticlesInRange,
  maxRangeDays,
} from "@/lib/api/articles-range";
import type { Article } from "@/lib/api/articles";

vi.mock("@/lib/api/articles", () => ({
  listArticles: vi.fn(),
}));

import { listArticles } from "@/lib/api/articles";

function article(
  id: string,
  mention_status: Article["mention_status"],
): Article {
  return {
    id,
    title: id,
    source_name: "Fonte",
    source_icon: null,
    url: `https://example.com/${id}`,
    published_at: null,
    first_discovered_at: "2026-12-01T12:00:00Z",
    summary: null,
    summary_status: "pending",
    summary_error: null,
    mention_status,
    mention_evidence: null,
  };
}

describe("listArticlesInRange", () => {
  beforeEach(() => {
    vi.mocked(listArticles).mockReset();
  });

  it("rejects ranges longer than the max", async () => {
    await expect(
      listArticlesInRange("2026-12-01", "2026-12-10", "sub"),
    ).rejects.toThrow(/Intervalo máximo/);
  });

  it("aggregates unique articles into mention lanes", async () => {
    vi.mocked(listArticles).mockImplementation(
      async ({ firstDiscoveredOn }) => {
        if (firstDiscoveredOn === "2026-12-01") {
          return {
            count: 2,
            next: null,
            previous: null,
            results: [article("a", "matched"), article("b", "not_matched")],
          };
        }
        return {
          count: 1,
          next: null,
          previous: null,
          results: [article("a", "matched"), article("c", "unverified")],
        };
      },
    );

    const board = await listArticlesInRange("2026-12-01", "2026-12-02", "sub");
    expect(board.matched.map((item) => item.id)).toEqual(["a"]);
    expect(board.not_matched.map((item) => item.id)).toEqual(["b"]);
    expect(board.unverified.map((item) => item.id)).toEqual(["c"]);
    expect(maxRangeDays()).toBe(7);
    expect(emptyMentionBoard().matched).toEqual([]);
  });

  it("follows pagination within a day", async () => {
    vi.mocked(listArticles)
      .mockResolvedValueOnce({
        count: 2,
        next: "http://api.test/page=2",
        previous: null,
        results: [article("p1", "matched")],
      })
      .mockResolvedValueOnce({
        count: 2,
        next: null,
        previous: null,
        results: [article("p2", "matched")],
      });

    const board = await listArticlesInRange("2026-12-01", "2026-12-01", "sub");
    expect(board.matched.map((item) => item.id)).toEqual(["p1", "p2"]);
    expect(listArticles).toHaveBeenCalledTimes(2);
  });
});
