"use client";

import { useSubjects } from "@/components/subject-context";

export function SubjectSelect({ onChange }: { onChange?: () => void }) {
  const { subjects, subjectId, selectSubject, loading } = useSubjects();

  return (
    <label className="flex items-center gap-2 text-xs text-text-muted">
      Assunto
      <select
        value={subjectId}
        disabled={loading}
        onChange={(event) => {
          selectSubject(event.target.value);
          onChange?.();
        }}
        className="max-w-56 rounded-[var(--radius)] border border-border bg-surface px-2 py-1.5 text-sm text-text"
      >
        {subjects.length === 0 && <option value="">Nenhum assunto</option>}
        {subjects.map((subject) => (
          <option key={subject.id} value={subject.id}>
            {subject.name}
          </option>
        ))}
      </select>
    </label>
  );
}
