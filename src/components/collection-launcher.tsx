"use client";

import { useState, type FormEvent } from "react";
import { useSubjects } from "@/components/subject-context";
import { CollectionProgress } from "@/components/collection-progress";
import { useCollectionJob } from "@/components/use-collection-job";

export function CollectionLauncher({ onFinished }: { onFinished: () => void }) {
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
    if (selected.length > 0) {
      void start(selected);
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
        </fieldset>
        <button
          type="submit"
          disabled={starting || active || selected.length === 0}
          className="rounded-sm bg-accent px-3 py-2 text-sm text-accent-fg disabled:opacity-50"
        >
          {starting ? "Registrando rodada…" : "Iniciar busca"}
        </button>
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
      {job && <CollectionProgress job={job} />}
    </section>
  );
}
