"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/errors";
import {
  emptyMentionBoard,
  listArticlesInRange,
  maxRangeDays,
  type MentionBoard,
} from "@/lib/api/articles-range";
import { MENTION_LANES, type MentionFilter } from "@/lib/articles/filters";
import {
  civilDateInSaoPaulo,
  daysBetweenCivil,
  shiftCivilDate,
} from "@/lib/dates/sao-paulo";
import { ArticleCardCompact } from "@/components/article-card-compact";
import { useSubjects } from "@/components/subject-context";
import { SubjectSelect } from "@/components/subject-select";
import { useOverviewColumnHeight } from "@/components/use-overview-column-height";

export function OverviewBoard() {
  const {
    subjectId,
    loading: subjectsLoading,
    error: subjectsError,
  } = useSubjects();
  const today = civilDateInSaoPaulo();
  const [from, setFrom] = useState(() => shiftCivilDate(today, -6));
  const [to, setTo] = useState(today);
  const [category, setCategory] = useState<MentionFilter>("all");
  const [board, setBoard] = useState<MentionBoard>(emptyMentionBoard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (subjectsLoading) {
      return;
    }
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        if (daysBetweenCivil(from, to) > maxRangeDays()) {
          setError(
            `Escolha no máximo ${maxRangeDays()} dias (a API filtra um dia por vez).`,
          );
          setBoard(emptyMentionBoard());
          return;
        }
        const next = await listArticlesInRange(from, to, subjectId);
        if (cancelled) {
          return;
        }
        setBoard(next);
      } catch (caught) {
        if (cancelled) {
          return;
        }
        if (caught instanceof ApiError) {
          if (caught.status === 401) {
            setError("Sessão expirada. Entre de novo.");
            return;
          }
        }
        if (caught instanceof Error) {
          setError(caught.message);
          return;
        }
        setError("Não foi possível carregar a visão geral.");
      } finally {
        if (cancelled) {
          return;
        }
        setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [from, to, subjectId, subjectsLoading]);

  const showAll = category === "all";
  const columnsRef = useOverviewColumnHeight(showAll && !loading && !error);
  const lanes = MENTION_LANES.filter(
    (lane) => showAll || lane.status === category,
  );
  const total = lanes.reduce(
    (count, lane) => count + board[lane.status].length,
    0,
  );

  return (
    <section className="@container flex min-h-0 min-w-0 flex-col gap-4">
      <div className="rounded-[var(--radius)] border border-border bg-surface px-4 py-3 sm:px-6">
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 [&>label]:min-w-0 [&>label]:flex-col [&>label]:items-stretch [&>label>*]:min-w-0 [&>label>*]:max-w-full sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:[&>label]:flex-row sm:[&>label]:items-center">
          <h2 className="col-span-2 text-base font-medium text-text">
            Visão geral
          </h2>
          <SubjectSelect
            onChange={() => {
              setBoard(emptyMentionBoard());
              setLoading(true);
            }}
          />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            <span id="overview-category-label">Categoria</span>
            <select
              aria-labelledby="overview-category-label"
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as MentionFilter)
              }
              className="h-8 rounded-[var(--radius)] border border-border bg-surface px-2 text-sm text-text"
            >
              <option value="all">Todas</option>
              {MENTION_LANES.map((lane) => (
                <option key={lane.status} value={lane.status}>
                  {lane.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            De
            <input
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className="h-8 rounded-[var(--radius)] border border-border bg-surface px-2 text-sm text-text"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Até
            <input
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              className="h-8 rounded-[var(--radius)] border border-border bg-surface px-2 text-sm text-text"
            />
          </label>
          <p className="col-span-2 text-sm text-text-muted">
            {total} {total === 1 ? "matéria" : "matérias"} · máx.{" "}
            {maxRangeDays()} dias
          </p>
        </div>
        {subjectsError && (
          <p role="alert" className="mt-2 text-sm text-status-bad">
            {subjectsError}
          </p>
        )}
      </div>

      {loading ? <p className="text-sm text-text-muted">Carregando…</p> : null}
      {!loading && error ? (
        <p className="text-sm text-status-bad">{error}</p>
      ) : null}

      {!loading && !error ? (
        <div className="min-w-0">
          {showAll && (
            <p className="mb-2 text-xs text-text-muted @min-[56rem]:hidden">
              Deslize para o lado para ver as outras colunas.
            </p>
          )}
          <div
            ref={columnsRef}
            role={showAll ? "region" : undefined}
            aria-label={showAll ? "Categorias da visão geral" : undefined}
            tabIndex={showAll ? 0 : undefined}
            className={
              showAll
                ? "grid min-w-0 snap-x snap-mandatory auto-cols-[100%] grid-flow-col items-start gap-3 overflow-x-auto overflow-y-hidden [height:var(--overview-column-height,auto)] @min-[56rem]:h-auto @min-[56rem]:grid-flow-row @min-[56rem]:items-stretch @min-[56rem]:grid-cols-3"
                : undefined
            }
          >
            {lanes.map((lane) => {
              const items = board[lane.status];
              return (
                <section
                  key={lane.status}
                  aria-label={lane.label}
                  className="flex min-w-0 snap-start flex-col rounded-[var(--radius)] border border-border bg-surface @min-[56rem]:min-h-72"
                >
                  <div className="flex items-center justify-between border-b border-border px-3 py-2">
                    <p className="text-sm font-medium text-text">
                      {lane.label}
                    </p>
                    <p className="text-xs text-text-muted">{items.length}</p>
                  </div>
                  <div
                    className={
                      showAll
                        ? "flex flex-1 flex-col gap-2 p-2 [overflow-wrap:anywhere]"
                        : "gap-2 p-2 [overflow-wrap:anywhere] md:columns-2 xl:columns-3 [&>article]:mb-2 [&>article]:break-inside-avoid"
                    }
                  >
                    {items.length === 0 ? (
                      <p className="px-1 py-4 text-xs text-text-muted">
                        Nenhuma neste período.
                      </p>
                    ) : null}
                    {items.map((article) => (
                      <ArticleCardCompact key={article.id} article={article} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
