"use client";

import { FormEvent, useEffect, useState } from "react";
import { getMe, updateMe } from "@/lib/api/me";
import { ApiError } from "@/lib/api/errors";

function profileError(error: unknown, fallback: string) {
  if (!(error instanceof ApiError)) {
    return fallback;
  }
  if (error.status === 401) {
    return "Sessão expirada. Entre novamente.";
  }
  if (error.status === 400) {
    return "E-mail inválido. Confira o formato.";
  }
  return fallback;
}

export function AccountProfileForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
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
        const profile = await getMe();
        if (cancelled) {
          return;
        }
        setUsername(profile.username);
        setEmail(profile.email);
        setLoaded(true);
      } catch (caught) {
        if (!cancelled) {
          setError(profileError(caught, "Não foi possível carregar a conta."));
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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) {
      return;
    }
    setSaving(true);
    setFeedback("");
    setError("");
    try {
      const profile = await updateMe({ email: email.trim() });
      setUsername(profile.username);
      setEmail(profile.email);
      setFeedback("E-mail da conta atualizado.");
    } catch (caught) {
      setError(profileError(caught, "Não foi possível salvar o e-mail."));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="min-w-0 space-y-4 rounded-sm border border-border bg-surface p-4 sm:p-6">
        <p className="text-sm text-text-muted" aria-live="polite">
          Carregando conta…
        </p>
      </section>
    );
  }

  if (!loaded) {
    return (
      <section className="min-w-0 space-y-3 rounded-sm border border-border bg-surface p-4 sm:p-6">
        <p className="text-sm text-status-bad">{error}</p>
        <button
          type="button"
          onClick={retry}
          className="rounded-[var(--radius)] border border-border bg-surface px-3 py-2 text-sm text-text hover:bg-surface-2"
        >
          Tentar de novo
        </button>
      </section>
    );
  }

  return (
    <section className="min-w-0 rounded-sm border border-border bg-surface p-4 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-medium text-text">Identidade</h2>
          <p className="text-sm text-text-muted">
            E-mail cadastrado da conta. Não é a lista de destinatários do Excel
            no Agendamento.
          </p>
        </div>
        <label className="flex flex-col gap-1 text-sm text-text">
          Usuário
          <input
            value={username}
            readOnly
            className="rounded-[var(--radius)] border border-border bg-surface-2 px-3 py-2 text-text-muted outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-text">
          E-mail cadastrado
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-[var(--radius)] border border-border bg-surface px-3 py-2 text-text outline-none focus:border-accent"
            placeholder="opcional"
          />
        </label>
        {error ? <p className="text-sm text-status-bad">{error}</p> : null}
        {feedback ? <p className="text-sm text-status-ok">{feedback}</p> : null}
        <button
          type="submit"
          disabled={saving}
          className="rounded-[var(--radius)] bg-primary px-3 py-2 text-sm text-accent-fg disabled:opacity-60"
        >
          Salvar
        </button>
      </form>
    </section>
  );
}
