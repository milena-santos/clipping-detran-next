"use client";

import {
  CollectionPhase,
  type PhaseState,
} from "@/components/collection-phase";
import { collectionEventPhase } from "@/lib/articles/collection-event";
import type {
  CollectionEvent,
  CollectionJob,
  JobStatus,
} from "@/lib/api/collections";

const phases = [
  { id: "search", label: "Buscar matérias" },
  { id: "reading", label: "Ler as notícias" },
  { id: "summary", label: "Gerar resumos" },
] as const;

const statusLabels: Record<JobStatus, string> = {
  pending: "Na fila",
  running: "Em andamento",
  succeeded: "Concluída",
  partial: "Concluída com falhas",
  failed: "Falhou",
  no_active_queries: "Sem consultas ativas",
};

type PhaseEvents = Record<(typeof phases)[number]["id"], CollectionEvent[]>;

function groupEvents(events: CollectionEvent[]) {
  const grouped: PhaseEvents = { search: [], reading: [], summary: [] };
  for (const event of events) {
    const phase = collectionEventPhase(event);
    if (phase !== "done") {
      grouped[phase].push(event);
    }
  }
  return grouped;
}

function phaseState(
  job: CollectionJob,
  phase: (typeof phases)[number]["id"],
  events: CollectionEvent[],
  currentPhase?: ReturnType<typeof collectionEventPhase>,
): PhaseState {
  if (job.phase === "queued" && phase === "search") {
    return "queued";
  }
  if (job.phase === "done") {
    if (job.status === "failed" && phase === currentPhase) {
      return "failed";
    }
    if (events.length > 0) {
      return "complete";
    }
    return "skipped";
  }
  if (phase === currentPhase) {
    return "active";
  }
  if (events.length > 0) {
    return "complete";
  }
  return "waiting";
}

export function CollectionProgress({ job }: { job: CollectionJob }) {
  const grouped = groupEvents(job.events);
  const latest = job.events.at(-1);
  const result = job.collection_result;
  const currentPhase = latest && collectionEventPhase(latest);
  const recentSummaries = grouped.summary
    .filter(
      (event) =>
        event.detail.status === "completed" && Boolean(event.detail.title),
    )
    .slice(-3)
    .reverse();

  return (
    <section
      aria-label="Progresso da busca"
      className="rounded-sm border border-border bg-bg p-4 sm:p-5"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium text-text">Progresso da busca</h3>
        <span
          role="status"
          className="rounded-sm border border-border bg-surface px-2 py-1 text-xs text-text-muted"
        >
          {statusLabels[job.status]}
        </span>
      </header>
      {!latest && (
        <p className="mb-3 text-sm text-text-muted">
          Busca registrada. Aguardando o processamento.
        </p>
      )}
      <ol className="space-y-2">
        {phases.map((phase) => {
          const events = grouped[phase.id];
          return (
            <CollectionPhase
              key={phase.id}
              label={phase.label}
              events={events}
              state={phaseState(job, phase.id, events, currentPhase)}
            />
          );
        })}
      </ol>
      {recentSummaries.length > 0 && (
        <div className="mt-4 border-t border-border pt-3">
          <h4 className="text-sm font-medium text-text">Resumos recentes</h4>
          <ul className="mt-2 space-y-1 text-sm text-text-muted">
            {recentSummaries.map((event) => (
              <li key={event.id} className="break-words">
                {event.detail.title}
              </li>
            ))}
          </ul>
        </div>
      )}
      {result && (
        <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-text-muted">
          <span>{result.results_received} resultados</span>
          <span>{result.articles_linked} matérias vinculadas</span>
          <span>{result.articles_new} novas</span>
          {result.queries_failed > 0 && (
            <span>{result.queries_failed} consultas com falha</span>
          )}
        </p>
      )}
      {job.status === "failed" && (
        <p className="mt-3 text-sm text-status-bad">
          A rodada foi interrompida.
        </p>
      )}
    </section>
  );
}
