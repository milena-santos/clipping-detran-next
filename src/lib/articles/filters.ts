import type { MentionStatus, SummaryStatus } from "@/lib/api/articles";

export type MentionFilter = MentionStatus | "all";
export type SummaryFilter = SummaryStatus | "all";

export const MENTION_OPTIONS: { value: MentionFilter; label: string }[] = [
  { value: "matched", label: "Com menção" },
  { value: "all", label: "Todos os resultados" },
  { value: "not_matched", label: "Sem menção" },
  { value: "unverified", label: "Não verificados" },
];

export const SUMMARY_OPTIONS: { value: SummaryFilter; label: string }[] = [
  { value: "all", label: "Qualquer resumo" },
  { value: "pending", label: "Pendente" },
  { value: "processing", label: "Gerando" },
  { value: "completed", label: "Pronto" },
  { value: "unavailable", label: "Indisponível" },
  { value: "failed", label: "Falhou" },
];

export const MENTION_LANES: { status: MentionStatus; label: string }[] = [
  { status: "matched", label: "Com menção" },
  { status: "not_matched", label: "Sem menção" },
  { status: "unverified", label: "Não verificados" },
];
