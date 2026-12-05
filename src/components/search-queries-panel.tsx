"use client";

import { SubjectForm } from "@/components/subject-form";
import { SubjectQueries } from "@/components/subject-queries";
import { useSubjects } from "@/components/subject-context";

export function SearchQueriesPanel() {
  const { subjects, loading, error, refresh } = useSubjects();

  return (
    <div className="space-y-4">
      <SubjectForm />
      {loading && (
        <p className="text-sm text-text-muted">Carregando assuntos…</p>
      )}
      {error && (
        <div role="alert" className="text-sm text-status-bad">
          {error}{" "}
          <button
            type="button"
            className="underline"
            onClick={() => void refresh()}
          >
            Tentar novamente
          </button>
        </div>
      )}
      {subjects.map((subject) => (
        <SubjectQueries key={subject.id} subject={subject} />
      ))}
    </div>
  );
}
