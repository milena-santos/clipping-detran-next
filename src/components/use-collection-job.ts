"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/errors";
import {
  getCollection,
  startCollection,
  type CollectionJob,
} from "@/lib/api/collections";

const JOB_KEY = "farol.collection";
const POLL_INTERVAL = 1800;

export function useCollectionJob(onFinished: () => void) {
  const [job, setJob] = useState<CollectionJob | null>(null);
  const [jobId, setJobId] = useState("");
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");
  const [pollError, setPollError] = useState("");

  useEffect(() => {
    const id = jobId || window.sessionStorage.getItem(JOB_KEY);
    if (!id) {
      return;
    }
    let cancelled = false;
    let timer: number | undefined;
    let lastEvent = 0;

    async function poll(acceptedId: string) {
      try {
        const next = await getCollection(acceptedId, lastEvent);
        if (cancelled) {
          return;
        }
        if (lastEvent === 0) {
          setJob(next);
        } else {
          setJob((current) => ({
            ...next,
            events: [...(current?.events ?? []), ...next.events],
          }));
        }
        lastEvent = next.events.at(-1)?.id ?? lastEvent;
        setPollError("");
        if (next.phase === "done") {
          onFinished();
          return;
        }
      } catch (caught) {
        if (cancelled) {
          return;
        }
        const missing = caught instanceof ApiError && caught.status === 404;
        if (missing) {
          window.sessionStorage.removeItem(JOB_KEY);
          setJob(null);
          setPollError("A rodada não está mais disponível.");
          return;
        }
        setPollError(
          "Conexão com o progresso interrompida. Tentando novamente…",
        );
      }
      timer = window.setTimeout(() => void poll(acceptedId), POLL_INTERVAL);
    }

    void poll(id);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [jobId, onFinished]);

  async function start(subjectIds: string[], requestedDate: string) {
    setStarting(true);
    setStartError("");
    try {
      const accepted = await startCollection(subjectIds, requestedDate);
      window.sessionStorage.setItem(JOB_KEY, accepted.id);
      setJob({ ...accepted, events: [], error: "", collection_result: null });
      setPollError("");
      setJobId(accepted.id);
    } catch {
      setStartError(
        "Não foi possível iniciar a busca. Verifique a seleção e tente novamente.",
      );
    } finally {
      setStarting(false);
    }
  }

  return { job, starting, start, startError, pollError };
}
