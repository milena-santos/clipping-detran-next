"use client";

import { useEffect, useState } from "react";
import {
  getCollectionSchedule,
  updateCollectionSchedule,
} from "@/lib/api/collection-schedule";
import { ApiError } from "@/lib/api/errors";

const TIME_SLOTS = [0, 1, 2];

function fillTimeSlots(times: string[]) {
  return TIME_SLOTS.map((index) => times[index] ?? "");
}

function scheduleError(error: unknown, message: string) {
  if (error instanceof ApiError && error.status === 401) {
    return "Sessão expirada. Entre novamente.";
  }
  return message;
}

export function ScheduleForm() {
  const [savedTimes, setSavedTimes] = useState<string[]>([]);
  const [times, setTimes] = useState(() => fillTimeSlots([]));
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [revision, setRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const schedule = await getCollectionSchedule();
        if (cancelled) {
          return;
        }
        setSavedTimes(schedule.run_times);
        setTimes(fillTimeSlots(schedule.run_times));
        setLoaded(true);
      } catch (caught) {
        if (!cancelled) {
          setError(
            scheduleError(caught, "Não foi possível carregar o agendamento."),
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [revision]);

  function retry() {
    setLoading(true);
    setError("");
    setRevision((value) => value + 1);
  }

  async function save(runTimes: string[]) {
    if (saving) {
      return;
    }
    setSaving(true);
    setFeedback("");
    setError("");
    try {
      const schedule = await updateCollectionSchedule(runTimes);
      setSavedTimes(schedule.run_times);
      setTimes(fillTimeSlots(schedule.run_times));
      setFeedback(
        schedule.run_times.length
          ? "Horários salvos."
          : "Agendamento desativado.",
      );
    } catch (caught) {
      setError(scheduleError(caught, "Não foi possível salvar o agendamento."));
    } finally {
      setSaving(false);
    }
  }

  const selectedTimes = times.filter(Boolean).sort();
  const hasDuplicates = new Set(selectedTimes).size !== selectedTimes.length;
  const hasChanges = selectedTimes.join(",") !== savedTimes.join(",");

  function changeTime(index: number, value: string) {
    const updated = [...times];
    updated[index] = value;
    setTimes(updated);
    setFeedback("");
    setError("");
  }

  return (
    <section className="min-w-0 space-y-4 rounded-sm border border-border bg-surface p-4 sm:p-6">
      <h2 className="font-medium text-text">Coleta diária</h2>
      {loading && (
        <p role="status" className="text-sm text-text-muted">
          Carregando agendamento…
        </p>
      )}
      {loaded && (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (hasChanges && !hasDuplicates) {
              void save(selectedTimes);
            }
          }}
        >
          <p className="rounded-sm bg-surface-2 px-3 py-2 text-sm text-text">
            {savedTimes.length
              ? `Horários ativos: ${savedTimes.join(", ")}.`
              : "Nenhum horário agendado."}
          </p>
          <fieldset disabled={saving} className="space-y-2">
            <legend className="text-sm text-text">
              Até três horários no fuso de São Paulo
            </legend>
            {TIME_SLOTS.map((index) => (
              <div key={index} className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 text-sm text-text">
                  Horário {index + 1}
                  <input
                    type="time"
                    value={times[index]}
                    onChange={(event) => changeTime(index, event.target.value)}
                    className="rounded-sm border border-border bg-surface px-2 py-2"
                  />
                </label>
                {times[index] && (
                  <button
                    type="button"
                    aria-label={`Remover horário ${index + 1}`}
                    onClick={() => changeTime(index, "")}
                    className="px-2 py-2 text-sm text-accent hover:underline"
                  >
                    Remover
                  </button>
                )}
              </div>
            ))}
          </fieldset>
          {hasDuplicates && (
            <p role="alert" className="text-sm text-status-bad">
              Escolha horários diferentes.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving || !hasChanges || hasDuplicates}
              className="rounded-sm bg-primary px-3 py-2 text-sm text-accent-fg disabled:opacity-50"
            >
              Salvar horários
            </button>
            {savedTimes.length > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void save([])}
                className="rounded-sm border border-border px-3 py-2 text-sm text-text disabled:opacity-50"
              >
                Desativar agendamento
              </button>
            )}
          </div>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-status-bad">
          {error}
        </p>
      )}
      {error && !loaded && (
        <button
          type="button"
          onClick={retry}
          className="text-sm text-accent underline"
        >
          Tentar novamente
        </button>
      )}
      {saving && (
        <p role="status" className="text-sm text-text-muted">
          Salvando…
        </p>
      )}
      {feedback && (
        <p role="status" className="text-sm text-status-ok">
          {feedback}
        </p>
      )}
    </section>
  );
}
