"use client";

import Link from "next/link";
import { useSubjects } from "@/components/subject-context";

export function ScheduleCoverage() {
  const { subjects, loading, error } = useSubjects();
  const activeSubjects = subjects
    .map((subject) => ({
      id: subject.id,
      name: subject.name,
      count: subject.queries.filter((query) => query.active).length,
    }))
    .filter((subject) => subject.count > 0);

  return (
    <section className="min-w-0 rounded-sm border border-border bg-surface">
      <div className="space-y-1 border-b border-border p-4 sm:px-6">
        <h2 className="font-medium text-text">Assuntos da coleta</h2>
        <p className="text-sm text-text-muted">
          A coleta diária usa as consultas ativas de cada assunto.
        </p>
      </div>
      {loading && (
        <p className="p-4 text-sm text-text-muted sm:px-6">
          Carregando assuntos…
        </p>
      )}
      {error && (
        <p role="alert" className="p-4 text-sm text-status-bad sm:px-6">
          {error}
        </p>
      )}
      {!loading && !error && activeSubjects.length === 0 && (
        <p className="p-4 text-sm text-text-muted sm:px-6">
          Nenhum assunto com consultas ativas.
        </p>
      )}
      {activeSubjects.length > 0 && (
        <ul className="divide-y divide-border">
          {activeSubjects.map((subject) => (
            <li
              key={subject.id}
              className="flex items-start justify-between gap-3 px-4 py-3 sm:px-6"
            >
              <span className="min-w-0 text-sm font-medium break-words text-text">
                {subject.name}
              </span>
              <span className="shrink-0 text-xs text-text-muted">
                {subject.count}{" "}
                {subject.count === 1 ? "consulta ativa" : "consultas ativas"}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-border px-4 py-3 sm:px-6">
        <Link
          href="/consultas"
          className="text-sm font-medium text-accent hover:underline"
        >
          Gerenciar consultas
        </Link>
      </div>
    </section>
  );
}
