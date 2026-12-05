import { describe, expect, it } from "vitest";

import {
  civilDateInSaoPaulo,
  daysBetweenCivil,
  eachCivilDateInRange,
  formatCivilDatePt,
  formatInstantInSaoPaulo,
  shiftCivilDate,
} from "@/lib/dates/sao-paulo";

describe("shiftCivilDate", () => {
  it("moves forward and backward", () => {
    expect(shiftCivilDate("2026-12-05", 1)).toBe("2026-12-06");
    expect(shiftCivilDate("2026-12-01", -1)).toBe("2026-11-30");
  });
});

describe("eachCivilDateInRange", () => {
  it("lists inclusive days and swaps inverted ranges", () => {
    expect(eachCivilDateInRange("2026-12-01", "2026-12-03")).toEqual([
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
    ]);
    expect(eachCivilDateInRange("2026-12-03", "2026-12-01")).toEqual([
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
    ]);
  });
});

describe("daysBetweenCivil", () => {
  it("counts inclusive days", () => {
    expect(daysBetweenCivil("2026-12-01", "2026-12-01")).toBe(1);
    expect(daysBetweenCivil("2026-12-01", "2026-12-07")).toBe(7);
  });
});

describe("formatCivilDatePt", () => {
  it("formats a civil day", () => {
    expect(formatCivilDatePt("2026-12-05")).toMatch(/2026/);
  });
});

describe("formatInstantInSaoPaulo", () => {
  it("formats an ISO instant", () => {
    expect(formatInstantInSaoPaulo("2026-12-05T15:00:00Z")).toMatch(/\d/);
  });
});

describe("civilDateInSaoPaulo", () => {
  it("formats a given instant and the default clock", () => {
    expect(civilDateInSaoPaulo(new Date("2026-12-05T15:00:00Z"))).toBe(
      "2026-12-05",
    );
    expect(civilDateInSaoPaulo()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
