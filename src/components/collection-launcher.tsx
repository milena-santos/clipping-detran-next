"use client";

import Link from "next/link";
import { civilDateInSaoPaulo, formatCivilDatePt } from "@/lib/dates/sao-paulo";
import { useState, type SubmitEvent } from "react";
import { useSubjects } from "@/components/subject-context";
import { CollectionProgress } from "@/components/collection-progress";
import { useCollectionJob } from "@/components/use-collection-job";

type Props = {
  onFinished: () => void;
  onShowRound: (id: string, date?: string | null) => void;
};

export function CollectionLauncher({ onFinished, onShowRound }: Props) {
  const today = civilDateInSaoPaulo();
  const [requestedDate, setRequestedDate] = useState(today);
  const { subjects, subjectId } = useSubjects();
  const [selection, setSelection] = useState<string[] | null>(null);
  const { job, starting, start, startError, pollError } =
    useCollectionJob(onFinished);
  const selected =
    selection ??
    subjects
      .filter((subject) => subject.id === subjectId)
      .map((subject) => subject.id);
  const active = Boolean(job && job.phase !== "done");

  function toggle(id: string) {
    if (selected.includes(id)) {
      setSelection(selected.filter((item) => item !== id));
      return;
    }
    setSelection([...selected, id]);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected.length > 0 && requestedDate && requestedDate <= today) {
      void start(selected, requestedDate);
    }
  }

  return (
    <section className="space-y-4 rounded-sm border border-border bg-surface p-4 sm:p-6">
      <form className="space-y-3" onSubmit={submit}>
        <fieldset disabled={starting || active} className="space-y-2">
          <legend className="font-medium text-text">Buscar agora</legend>
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            <div
              role="group"
              aria-labelledby="collection-subjects-label"
              className="min-w-0 space-y-1"
            >
              <p id="collection-subjects-label" className="text-sm text-text">
                Assuntos da rodada
              </p>
              <div className="flex flex-wrap gap-2">
                {subjects.map((subject) => (
                  <label
                    key={subject.id}
                    className="flex min-h-9 min-w-0 max-w-full items-center gap-2 rounded-sm border border-border px-3 py-1.5 text-sm [overflow-wrap:anywhere]"
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(subject.id)}
                      onChange={() => toggle(subject.id)}
                    />
                    {subject.name}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex w-fit flex-col gap-1 text-sm text-text">
              Data do clipping
              <input
                type="date"
                required
                max={today}
                value={requestedDate}
                onChange={(event) => setRequestedDate(event.target.value)}
                className="h-9 rounded-sm border border-border bg-surface px-2"
              />
            </label>
            <button
              type="submit"
              disabled={selected.length === 0}
              className="min-h-9 rounded-sm bg-primary px-3 py-1.5 text-sm text-accent-fg disabled:opacity-50"
            >
              {starting ? "Registrando rodada…" : "Iniciar busca"}
            </button>
          </div>
        </fieldset>
        <p className="text-xs text-text-muted">
          Para buscas automáticas, configure um horário em{" "}
          <Link href="/agendamento" className="text-accent underline">
            Agendamento
          </Link>
          .
        </p>
        {startError && (
          <p role="alert" className="text-sm text-status-bad">
            {startError}
          </p>
        )}
      </form>
      {pollError && (
        <p role="status" className="text-sm text-status-warn">
          {pollError}
        </p>
      )}
      {job && (
        <div className="space-y-2">
          {job.requested_date && (
            <p className="text-sm text-text-muted">
              Busca para {formatCivilDatePt(job.requested_date)}
            </p>
          )}
          <CollectionProgress job={job} />
          {job.collection_result &&
            job.collection_result.articles_linked > 0 && (
              <button
                type="button"
                onClick={() => onShowRound(job.id, job.requested_date)}
                className="text-sm text-accent underline"
              >
                Ver todos os resultados desta rodada
              </button>
            )}
        </div>
      )}
    </section>
  );
}
