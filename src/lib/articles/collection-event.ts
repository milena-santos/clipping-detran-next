import type { CollectionEvent } from "@/lib/api/collections";

const summaryStatus: Record<string, string> = {
  completed: "Resumo pronto",
  unavailable: "Sem texto suficiente para resumir",
  pending: "Resumo pendente para outra rodada",
  processing: "Resumo em andamento",
  failed: "Não foi possível gerar o resumo",
};

export function describeCollectionEvent(event: CollectionEvent) {
  if (event.stage !== "summarize") {
    return event.message;
  }
  if (event.detail.step === "inference") {
    return "Aguardando o serviço gerar o resumo.";
  }
  if (event.detail.step === "extraction_result") {
    if (event.detail.status === "extracted") {
      return "Texto extraído.";
    }
    if (event.detail.status === "pending") {
      return "Leitura adiada para outra rodada.";
    }
    return "Texto indisponível.";
  }
  if (event.detail.status && event.detail.step !== "inference_wait") {
    return summaryStatus[event.detail.status] ?? event.message;
  }
  if (event.message.toLowerCase().startsWith("verificando resumo de ")) {
    return "Verificando o texto para resumir.";
  }
  if (event.message.toLowerCase().startsWith("lendo ")) {
    return "Lendo a matéria.";
  }
  return event.message;
}

export function collectionEventPhase(event: CollectionEvent) {
  if (event.stage === "collect") {
    if (event.detail.step === "done") {
      return "done";
    }
    return "search";
  }
  if (event.detail.step?.startsWith("extraction")) {
    return "reading";
  }
  if (event.message.toLowerCase().startsWith("lendo ")) {
    return "reading";
  }
  if (event.detail.step === "summarize") {
    return "reading";
  }
  return "summary";
}
