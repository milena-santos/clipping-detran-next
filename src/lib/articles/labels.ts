import type { MentionStatus, SummaryStatus } from "@/lib/api/articles";

export function summaryStatusLabel(status: SummaryStatus): string {
  if (status === "pending") {
    return "Resumo pendente";
  }
  if (status === "processing") {
    return "Gerando resumo";
  }
  if (status === "completed") {
    return "Resumo pronto";
  }
  if (status === "unavailable") {
    return "Resumo indisponível";
  }
  return "Falha no resumo";
}

export function summaryStatusTone(status: SummaryStatus): string {
  if (status === "completed") {
    return "text-status-ok";
  }
  if (status === "pending") {
    return "text-status-warn";
  }
  if (status === "processing") {
    return "text-status-warn";
  }
  if (status === "unavailable") {
    return "text-status-warn";
  }
  return "text-status-bad";
}

export function mentionStatusLabel(status: MentionStatus): string {
  if (status === "matched") {
    return "Menção encontrada";
  }
  if (status === "not_matched") {
    return "Sem menção encontrada";
  }
  return "Não foi possível verificar";
}
