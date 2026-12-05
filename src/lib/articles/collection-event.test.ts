import { describe, expect, it } from "vitest";

import {
  collectionEventPhase,
  describeCollectionEvent,
} from "@/lib/articles/collection-event";
import type { CollectionEvent } from "@/lib/api/collections";

function event(
  stage: CollectionEvent["stage"],
  message: string,
  detail: CollectionEvent["detail"] = {},
): CollectionEvent {
  return {
    id: 1,
    stage,
    message,
    detail,
    created_at: "2026-12-05T12:00:00Z",
  };
}

describe("describeCollectionEvent", () => {
  it("returns collect messages as-is", () => {
    expect(
      describeCollectionEvent(event("collect", "Active queries in scope: 2.")),
    ).toBe("Active queries in scope: 2.");
  });

  it("maps summarize steps", () => {
    expect(
      describeCollectionEvent(event("summarize", "x", { step: "inference" })),
    ).toBe("Aguardando o serviço gerar o resumo.");
    expect(
      describeCollectionEvent(
        event("summarize", "x", {
          step: "extraction_result",
          status: "extracted",
        }),
      ),
    ).toBe("Texto extraído.");
    expect(
      describeCollectionEvent(
        event("summarize", "x", {
          step: "extraction_result",
          status: "pending",
        }),
      ),
    ).toBe("Leitura adiada para outra rodada.");
    expect(
      describeCollectionEvent(
        event("summarize", "x", {
          step: "extraction_result",
          status: "unavailable",
        }),
      ),
    ).toBe("Texto indisponível.");
    expect(
      describeCollectionEvent(
        event("summarize", "fallback", { status: "completed" }),
      ),
    ).toBe("Resumo pronto");
    expect(
      describeCollectionEvent(event("summarize", "msg", { status: "weird" })),
    ).toBe("msg");
    expect(
      describeCollectionEvent(
        event("summarize", "Verificando resumo de Artigo X", {
          step: "inference_wait",
        }),
      ),
    ).toBe("Verificando o texto para resumir.");
    expect(
      describeCollectionEvent(event("summarize", "Lendo matéria Y", {})),
    ).toBe("Lendo a matéria.");
    expect(describeCollectionEvent(event("summarize", "outro", {}))).toBe(
      "outro",
    );
  });
});

describe("collectionEventPhase", () => {
  it("classifies stages", () => {
    expect(collectionEventPhase(event("collect", "x"))).toBe("search");
    expect(collectionEventPhase(event("collect", "x", { step: "done" }))).toBe(
      "done",
    );
    expect(
      collectionEventPhase(event("summarize", "x", { step: "extraction" })),
    ).toBe("reading");
    expect(collectionEventPhase(event("summarize", "Lendo matéria", {}))).toBe(
      "reading",
    );
    expect(
      collectionEventPhase(event("summarize", "x", { step: "summarize" })),
    ).toBe("reading");
    expect(
      collectionEventPhase(event("summarize", "x", { step: "inference" })),
    ).toBe("summary");
  });
});
