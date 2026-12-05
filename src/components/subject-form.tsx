"use client";

import { useState, type FormEvent } from "react";
import { useSubjects } from "@/components/subject-context";
import { ApiError } from "@/lib/api/errors";
import { createSubject, suggestSubjectTerms } from "@/lib/api/subjects";

const inputClass =
  "w-full rounded-sm border border-border bg-surface px-3 py-2 text-sm text-text";

function splitTerms(input: string) {
  const terms = [];
  for (const line of input.split("\n")) {
    const term = line.trim();
    if (term) {
      terms.push(term);
    }
  }
  return terms;
}

export function SubjectForm() {
  const { refresh, selectSubject } = useSubjects();
  const [name, setName] = useState("");
  const [context, setContext] = useState("");
  const [terms, setTerms] = useState("");
  const [busy, setBusy] = useState<"suggesting" | "saving" | null>(null);
  const [error, setError] = useState("");

  async function suggest() {
    if (!name.trim()) {
      setError("Informe o nome do assunto para gerar sugestões.");
      return;
    }
    setBusy("suggesting");
    setError("");
    try {
      const response = await suggestSubjectTerms({
        name: name.trim(),
        context: context.trim(),
      });
      setTerms(response.terms.join("\n"));
    } catch {
      setError(
        "Não foi possível gerar sugestões. Você pode preencher os termos à mão.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) {
      return;
    }
    setBusy("saving");
    setError("");
    try {
      const subject = await createSubject(
        { name: name.trim(), context: context.trim() },
        splitTerms(terms),
      );
      await refresh();
      selectSubject(subject.id);
      setName("");
      setContext("");
      setTerms("");
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 400) {
        setError(
          "Confira se o nome do assunto já existe e se os termos são distintos.",
        );
        return;
      }
      setError("Não foi possível salvar o assunto.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <form
      onSubmit={save}
      className="space-y-4 rounded-sm border border-border bg-surface p-4 sm:p-6"
    >
      <h2 className="text-base font-medium text-text">Novo assunto</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm text-text">
          <span>Nome</span>
          <input
            className={inputClass}
            value={name}
            maxLength={120}
            required
            disabled={Boolean(busy)}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm text-text">
          <span>Recorte (opcional)</span>
          <input
            className={inputClass}
            value={context}
            maxLength={255}
            placeholder="Ex.: Minas Gerais"
            disabled={Boolean(busy)}
            onChange={(event) => setContext(event.target.value)}
          />
        </label>
      </div>
      <button
        type="button"
        disabled={Boolean(busy)}
        className="rounded-sm border border-border px-3 py-2 text-sm text-accent disabled:opacity-50"
        onClick={() => void suggest()}
      >
        {busy === "suggesting" && "Gerando sugestões…"}
        {busy !== "suggesting" && "Sugerir termos com IA"}
      </button>
      <label className="block space-y-1 text-sm text-text">
        <span>Termos aprovados · um por linha</span>
        <textarea
          className={inputClass}
          rows={4}
          value={terms}
          required
          disabled={Boolean(busy)}
          onChange={(event) => setTerms(event.target.value)}
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-status-bad">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={Boolean(busy)}
        className="rounded-sm bg-accent px-3 py-2 text-sm text-accent-fg disabled:opacity-50"
      >
        Confirmar assunto
      </button>
    </form>
  );
}
