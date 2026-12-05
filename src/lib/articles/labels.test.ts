import { describe, expect, it } from "vitest";

import { mentionStatusLabel, summaryStatusLabel, summaryStatusTone } from "@/lib/articles/labels";

describe("summaryStatusLabel", () => {
  it("maps each status", () => {
    expect(summaryStatusLabel("pending")).toBe("Resumo pendente");
    expect(summaryStatusLabel("processing")).toBe("Gerando resumo");
    expect(summaryStatusLabel("completed")).toBe("Resumo pronto");
    expect(summaryStatusLabel("unavailable")).toBe("Resumo indisponível");
    expect(summaryStatusLabel("failed")).toBe("Falha no resumo");
  });
});

describe("summaryStatusTone", () => {
  it("maps each status", () => {
    expect(summaryStatusTone("completed")).toBe("text-status-ok");
    expect(summaryStatusTone("pending")).toBe("text-status-warn");
    expect(summaryStatusTone("processing")).toBe("text-status-warn");
    expect(summaryStatusTone("unavailable")).toBe("text-status-warn");
    expect(summaryStatusTone("failed")).toBe("text-status-bad");
  });
});

describe("mentionStatusLabel", () => {
  it("maps each status", () => {
    expect(mentionStatusLabel("matched")).toBe("Menção encontrada");
    expect(mentionStatusLabel("not_matched")).toBe("Sem menção encontrada");
    expect(mentionStatusLabel("unverified")).toBe("Não foi possível verificar");
  });
});
