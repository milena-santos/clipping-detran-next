"use client";

import { useEffect, useState } from "react";
import {
  generateArticleSummary,
  getArticleSummary,
  invalidateArticles,
  type Article,
} from "@/lib/api/articles";
import { ApiError } from "@/lib/api/errors";
import { summaryStatusLabel, summaryStatusTone } from "@/lib/articles/labels";

const POLL_INTERVAL = 3_000;
const SOURCE_READ_ERROR = "Could not read the source page. Try again later.";

function summaryRequestError(error: unknown, message: string) {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Sessão expirada. Entre novamente.";
    }
  }
  return message;
}

export function ArticleSummary({
  article,
  compact = false,
}: {
  article: Article;
  compact?: boolean;
}) {
  const [result, setResult] =
    useState<Awaited<ReturnType<typeof getArticleSummary>>>();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [pollError, setPollError] = useState("");
  const summary = result ?? article;
  const processing = summary.summary_status === "processing";

  useEffect(() => {
    if (!processing || pollError) {
      return;
    }
    let active = true;
    let timer = window.setTimeout(check, POLL_INTERVAL);

    async function check() {
      try {
        const next = await getArticleSummary(article.id);
        if (!active) {
          return;
        }
        setResult(next);
        if (next.summary_status === "processing") {
          timer = window.setTimeout(check, POLL_INTERVAL);
          return;
        }
        invalidateArticles();
      } catch (caught) {
        if (active) {
          setPollError(
            summaryRequestError(caught, "Não foi possível verificar o resumo."),
          );
        }
      }
    }

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [article.id, processing, pollError]);

  async function generate() {
    if (sending) {
      return;
    }
    setSending(true);
    setError("");
    try {
      setResult(await generateArticleSummary(article.id));
      invalidateArticles();
    } catch (caught) {
      setError(
        summaryRequestError(
          caught,
          "Não foi possível solicitar o resumo. Tente novamente.",
        ),
      );
    } finally {
      setSending(false);
    }
  }

  const failed = summary.summary_status === "failed";
  const pending = summary.summary_status === "pending";
  const generationError = failed || (pending && Boolean(summary.summary_error));
  const sourceReadFailed = summary.summary_error === SOURCE_READ_ERROR;
  const statusLabel = generationError
    ? "Falha ao gerar resumo"
    : summaryStatusLabel(summary.summary_status);
  const busy = sending || (processing && !pollError);
  const message =
    error ||
    pollError ||
    (sourceReadFailed
      ? "Não foi possível ler a página da matéria. Você pode tentar novamente."
      : generationError
        ? "Não foi possível gerar o resumo."
        : "");
  const actionClass =
    "rounded-sm border border-border px-2.5 py-1.5 text-xs text-accent hover:bg-surface-2";

  return (
    <div className="space-y-1.5" aria-busy={busy}>
      <p
        className={`text-xs ${busy ? "text-status-warn" : summaryStatusTone(generationError ? "failed" : summary.summary_status)}`}
        role="status"
      >
        {busy && (
          <span
            aria-hidden="true"
            className="mr-1.5 inline-block size-3 rounded-full border border-current border-r-transparent align-[-2px] motion-safe:animate-spin"
          />
        )}
        {busy ? "Gerando resumo…" : statusLabel}
      </p>
      {summary.summary && (
        <p
          className={`whitespace-pre-line ${compact ? "text-xs leading-relaxed text-text-muted" : "text-sm leading-relaxed text-text"}`}
        >
          {summary.summary}
        </p>
      )}
      {!summary.summary && summary.summary_status === "unavailable" && (
        <p className="text-xs text-text-muted">
          O conteúdo da fonte não pôde ser resumido.
        </p>
      )}
      {message && (
        <p role="alert" className="text-xs text-status-bad">
          {message}
        </p>
      )}
      {!busy && (pending || failed) && (
        <button
          type="button"
          className={actionClass}
          onClick={() => void generate()}
        >
          {generationError || error ? "Tentar novamente" : "Gerar resumo"}
        </button>
      )}
      {processing && pollError && (
        <button
          type="button"
          className={actionClass}
          onClick={() => setPollError("")}
        >
          Verificar resumo
        </button>
      )}
    </div>
  );
}
