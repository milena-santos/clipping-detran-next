"use client";

import { useState, type FormEvent } from "react";
import { useSubjects } from "@/components/subject-context";
import {
  createSearchQuery,
  setSearchQueryActive,
  type SearchQuery,
} from "@/lib/api/search-queries";
import type { SearchSubject } from "@/lib/api/subjects";

export function SubjectQueries({ subject }: { subject: SearchSubject }) {
  const { refresh } = useSubjects();
  const [busy, setBusy] = useState(false);
  const [term, setTerm] = useState("");
  const [error, setError] = useState("");

  async function update(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      await refresh();
    } catch {
      setError("Não foi possível alterar os termos. Verifique se o termo já existe.");
    } finally {
      setBusy(false);
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void update(async () => {
      await createSearchQuery(subject.id, term.trim());
      setTerm("");
    });
  }

  function toggle(query: SearchQuery) {
    void update(() => setSearchQueryActive(query.id, !query.active));
  }

  return (
    <section className="rounded-sm border border-border bg-surface p-4 sm:p-6">
      <h2 className="text-base font-medium text-text">{subject.name}</h2>
      {subject.context && <p className="mt-1 text-sm text-text-muted">{subject.context}</p>}
      <ul className="mt-3 divide-y divide-border">
        {subject.queries.map((query) => (
          <li key={query.id} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span>{query.term}</span>
            <label className="flex items-center gap-2 text-text-muted">
              <input
                type="checkbox"
                checked={query.active}
                disabled={busy}
                onChange={() => toggle(query)}
                aria-label={`Ativar busca por ${query.term}`}
              />
              Ativo
            </label>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-3 flex gap-2">
        <input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          required
          maxLength={255}
          aria-label={`Novo termo em ${subject.name}`}
          placeholder="Novo termo"
          className="min-w-0 flex-1 rounded-sm border border-border px-2 py-1 text-sm"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-sm border border-border px-2 py-1 text-sm text-accent disabled:opacity-50"
        >
          Adicionar termo
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm text-status-bad">
          {error}
        </p>
      )}
    </section>
  );
}
