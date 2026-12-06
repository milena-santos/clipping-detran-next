"use client";

import { useState } from "react";
import { IconChevronLeft, IconChevronRight } from "@/components/icons";
import { SubjectSelect } from "@/components/subject-select";
import { useSubjects } from "@/components/subject-context";
import {
  MENTION_OPTIONS,
  SUMMARY_OPTIONS,
  type MentionFilter,
  type SummaryFilter,
} from "@/lib/articles/filters";
import {
  civilDateInSaoPaulo,
  formatCivilDatePt,
  shiftCivilDate,
} from "@/lib/dates/sao-paulo";

type DayClippingFiltersProps = {
  day: string;
  round: { id: string; date?: string | null } | null;
  onCloseRound: () => void;
  count: number;
  mentionFilter: MentionFilter;
  summaryFilter: SummaryFilter;
  onDayChange: (day: string) => void;
  onSubjectChange: () => void;
  onMentionChange: (value: MentionFilter) => void;
  onSummaryChange: (value: SummaryFilter) => void;
};

const calendarButton =
  "flex h-8 w-8 items-center justify-center rounded-sm border border-border text-text hover:bg-surface-2";

export function DayClippingFilters({
  day,
  round,
  onCloseRound,
  count,
  mentionFilter,
  summaryFilter,
  onDayChange,
  onSubjectChange,
  onMentionChange,
  onSummaryChange,
}: DayClippingFiltersProps) {
  const [expanded, setExpanded] = useState(false);
  const { error } = useSubjects();
  const today = civilDateInSaoPaulo();

  return (
    <div className="border-b border-border px-4 py-3 sm:px-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="text-base font-medium text-text">
          {round ? "Resultados da rodada" : "Clipping do dia"}
        </h2>
        {round ? (
          <button
            type="button"
            onClick={onCloseRound}
            className="text-sm text-accent underline"
          >
            Voltar ao clipping
          </button>
        ) : (
          <SubjectSelect onChange={onSubjectChange} />
        )}
        {error && (
          <p role="alert" className="text-sm text-status-bad">
            {error}
          </p>
        )}
        {round?.date && (
          <p className="text-sm text-text-muted">
            {formatCivilDatePt(round.date)}
          </p>
        )}
        {!round && (
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              aria-label="Dia anterior"
              onClick={() => onDayChange(shiftCivilDate(day, -1))}
              className={calendarButton}
            >
              <IconChevronLeft />
            </button>
            <p className="min-w-28 px-1 text-center text-sm font-medium text-text">
              {formatCivilDatePt(day)}
            </p>
            <button
              type="button"
              aria-label="Próximo dia"
              disabled={day >= today}
              onClick={() => onDayChange(shiftCivilDate(day, 1))}
              className={calendarButton}
            >
              <IconChevronRight />
            </button>
            {day !== today && (
              <button
                type="button"
                onClick={() => onDayChange(today)}
                className="rounded-sm px-2 py-1 text-xs text-accent hover:underline"
              >
                Hoje
              </button>
            )}
            <input
              type="date"
              value={day}
              aria-label="Escolher dia"
              max={today}
              onChange={(event) => onDayChange(event.target.value)}
              className="h-8 rounded-sm border border-border bg-surface px-2 text-xs text-text"
            />
          </div>
        )}
        <p className="text-sm text-text-muted">
          {count} {count === 1 ? "matéria" : "matérias"}
        </p>
      </div>
      {!round && (
        <p className="mt-2 text-xs text-text-muted">
          Matérias com data de publicação ou atualização indicada na busca.
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {MENTION_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={mentionFilter === option.value}
            onClick={() => onMentionChange(option.value)}
            className="rounded-sm border border-border px-2.5 py-1 text-xs text-text hover:bg-surface-2 aria-pressed:border-accent aria-pressed:bg-primary aria-pressed:text-accent-fg"
          >
            {option.label}
          </button>
        ))}
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className="rounded-sm border border-border px-2.5 py-1 text-xs text-text-muted hover:bg-surface-2"
        >
          {expanded ? "Menos filtros" : "Mais filtros"}
        </button>
      </div>
      {expanded && (
        <label className="mt-3 flex max-w-xs flex-col gap-1 text-xs text-text-muted">
          Situação do resumo
          <select
            value={summaryFilter}
            onChange={(event) =>
              onSummaryChange(event.target.value as SummaryFilter)
            }
            className="rounded-sm border border-border bg-surface px-2 py-1.5 text-sm text-text"
          >
            {SUMMARY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
