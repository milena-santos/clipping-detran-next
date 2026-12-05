import { CollectionCurrentStep } from "@/components/collection-current-step";
import type { CollectionEvent } from "@/lib/api/collections";

export type PhaseState =
  "active" | "queued" | "complete" | "waiting" | "failed" | "skipped";

const labels: Record<PhaseState, string> = {
  active: "Em andamento",
  queued: "Na fila",
  complete: "Concluída",
  waiting: "Aguardando",
  failed: "Interrompida",
  skipped: "Sem trabalho nesta rodada",
};

function Indicator({ state }: { state: PhaseState }) {
  if (state === "active" || state === "queued") {
    return (
      <span
        aria-hidden
        className="mt-0.5 size-4 shrink-0 rounded-full border-2 border-accent/25 border-t-accent motion-safe:animate-spin"
      />
    );
  }
  if (state === "complete") {
    return (
      <span aria-hidden className="w-4 shrink-0 text-center text-status-ok">
        ✓
      </span>
    );
  }
  if (state === "failed") {
    return (
      <span aria-hidden className="w-4 shrink-0 text-center text-status-bad">
        !
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="mt-1.5 ml-1 size-2 shrink-0 rounded-full border border-text-muted/50"
    />
  );
}

export function CollectionPhase({
  label,
  state,
  events,
}: {
  label: string;
  state: PhaseState;
  events: CollectionEvent[];
}) {
  const latest = events.at(-1);
  const position = events.findLast((event) => event.detail.index !== undefined);

  return (
    <li
      aria-current={state === "active" ? "step" : undefined}
      className="flex items-start gap-3 border-b border-border py-2.5 last:border-b-0"
    >
      <Indicator state={state} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="text-sm font-medium text-text">{label}</p>
          <span className="text-xs text-text-muted">{labels[state]}</span>
        </div>
        {state === "active" && latest && (
          <CollectionCurrentStep
            key={latest.id}
            event={latest}
            position={position?.detail}
          />
        )}
        {state === "failed" && latest && (
          <p className="text-sm text-text-muted">{latest.detail.title}</p>
        )}
      </div>
    </li>
  );
}
