"use client";

import Link from "next/link";
import { civilDateInSaoPaulo, formatCivilDatePt } from "@/lib/dates/sao-paulo";
import { useState, type FormEvent } from "react";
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

  function submit(event: FormEvent<HTMLFormElement>) {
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
          <p className="text-sm text-text-muted">
            Selecione os assuntos desta rodada.
          </p>
          <div className="flex flex-wrap gap-2">
            {subjects.map((subject) => (
              <label
                key={subject.id}
                className="flex items-center gap-2 rounded-sm border border-border px-3 py-1.5 text-sm"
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
          <label className="flex w-fit flex-col gap-1 text-sm text-text">
            Data do clipping
            <input
              type="date"
              required
              max={today}
              value={requestedDate}
              onChange={(event) => setRequestedDate(event.target.value)}
              className="rounded-sm border border-border bg-surface px-2 py-1.5"
            />
          </label>
        </fieldset>
        <button
          type="submit"
          disabled={starting || active || selected.length === 0}
          className="rounded-sm bg-accent px-3 py-2 text-sm text-accent-fg disabled:opacity-50"
        >
          {starting ? "Registrando rodada…" : "Iniciar busca"}
        </button>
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
