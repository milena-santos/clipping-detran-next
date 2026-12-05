"use client";

import { useEffect, useRef, useState } from "react";
import { listArticles, type Article } from "@/lib/api/articles";
import { ApiError } from "@/lib/api/errors";
import type { MentionFilter, SummaryFilter } from "@/lib/articles/filters";
import { civilDateInSaoPaulo } from "@/lib/dates/sao-paulo";
import { ArticleRow } from "@/components/article-row";
import { DayClippingFilters } from "@/components/day-clipping-filters";
import { useSubjects } from "@/components/subject-context";

const PAGE_SIZE = 20;

type Props = {
  revision: number;
  round: { id: string; date?: string | null } | null;
  onCloseRound: () => void;
};

export function DayClipping({ revision, round, onCloseRound }: Props) {
  const { subjectId, loading: subjectsLoading } = useSubjects();
  const listTopRef = useRef<HTMLDivElement>(null);
  const hasLoadedRef = useRef(false);
  const [day, setDay] = useState(civilDateInSaoPaulo);
  const [page, setPage] = useState(1);
  const [mentionFilter, setMentionFilter] = useState<MentionFilter>(
    round ? "all" : "matched",
  );
  const [summaryFilter, setSummaryFilter] = useState<SummaryFilter>("all");
  const [articles, setArticles] = useState<Article[]>([]);
  const [count, setCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPrevPage, setHasPrevPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (subjectsLoading) {
      return;
    }
    let cancelled = false;

    async function load() {
      if (hasLoadedRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError("");
      try {
        const response = await listArticles({
          clippingOn: round ? undefined : day,
          collectionJobId: round?.id,
          subjectId: round ? undefined : subjectId,
          page,
          mentionStatus: mentionFilter,
          summaryStatus: summaryFilter === "all" ? undefined : summaryFilter,
        });
        if (cancelled) {
          return;
        }

        const totalPages = Math.max(1, Math.ceil(response.count / PAGE_SIZE));
        if (response.count > 0 && page > totalPages) {
          setPage(totalPages);
          return;
        }

        setArticles(response.results);
        setCount(response.count);
        setHasNextPage(Boolean(response.next));
        setHasPrevPage(Boolean(response.previous));
        hasLoadedRef.current = true;
        if (page > 1) {
          listTopRef.current?.scrollIntoView({
            block: "start",
            behavior: "smooth",
          });
        }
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
        setError("Não foi possível carregar o clipping do dia.");
      } finally {
        if (cancelled) {
          return;
        }
        setLoading(false);
        setRefreshing(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [
    day,
    page,
    mentionFilter,
    summaryFilter,
    subjectId,
    subjectsLoading,
    revision,
    round,
  ]);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const showPager = count > PAGE_SIZE;

  function onMentionChange(value: MentionFilter) {
    setMentionFilter(value);
    setPage(1);
  }

  function onSummaryChange(value: SummaryFilter) {
    setSummaryFilter(value);
    setPage(1);
  }

  function onSubjectChange() {
    setArticles([]);
    setCount(0);
    setPage(1);
    setLoading(true);
  }

  function onDayPick(value: string) {
    if (!value) {
      return;
    }
    setDay(value);
    setPage(1);
  }

  function goPrev() {
    if (!hasPrevPage) {
      return;
    }
    setPage((current) => current - 1);
  }

  function goNext() {
    if (!hasNextPage) {
      return;
    }
    setPage((current) => current + 1);
  }

  return (
    <section className="rounded-[var(--radius)] border border-border bg-surface">
      <DayClippingFilters
        day={day}
        round={round}
        onCloseRound={onCloseRound}
        count={count}
        mentionFilter={mentionFilter}
        summaryFilter={summaryFilter}
        onDayChange={onDayPick}
        onSubjectChange={onSubjectChange}
        onMentionChange={onMentionChange}
        onSummaryChange={onSummaryChange}
      />

      <div ref={listTopRef} />

      {loading ? (
        <p className="px-4 py-8 text-sm text-text-muted sm:px-6">Carregando…</p>
      ) : null}

      {!loading && error ? (
        <p className="px-4 py-8 text-sm text-status-bad sm:px-6">{error}</p>
      ) : null}

      {!loading && !error && articles.length === 0 ? (
        <p className="px-4 py-8 text-sm text-text-muted sm:px-6">
          Nenhuma matéria com os filtros atuais.
        </p>
      ) : null}

      {!loading && !error && articles.length > 0 ? (
        <div className={refreshing ? "opacity-60" : undefined}>
          {articles.map((article) => (
            <ArticleRow key={article.id} article={article} />
          ))}
        </div>
      ) : null}

      {!loading && !error && showPager ? (
        <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={!hasPrevPage || refreshing}
            onClick={goPrev}
            className="rounded-[var(--radius)] border border-border px-3 py-1.5 text-sm text-text disabled:opacity-40"
          >
            Anterior
          </button>
          <p className="text-xs text-text-muted">
            Página {page} de {totalPages}
          </p>
          <button
            type="button"
            disabled={!hasNextPage || refreshing}
            onClick={goNext}
            className="rounded-[var(--radius)] border border-border px-3 py-1.5 text-sm text-text disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      ) : null}
    </section>
  );
}
