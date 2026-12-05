"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/errors";
import { writeSession } from "@/lib/auth/token";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await login(username, password);
      writeSession(response.token, username.trim(), remember);
      router.replace("/");
    } catch (caught) {
      setPending(false);
      if (caught instanceof ApiError) {
        if (caught.status === 401) {
          setError("Usuário ou senha inválidos.");
          return;
        }
      }
      setError("Não foi possível entrar. Tente de novo.");
      return;
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm text-text">
        Usuário
        <input
          name="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="rounded-[var(--radius)] border border-border bg-surface px-3 py-2 text-text outline-none focus:border-accent"
          required
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-text">
        Senha
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-[var(--radius)] border border-border bg-surface px-3 py-2 text-text outline-none focus:border-accent"
          required
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-text">
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
          className="size-4 rounded border-border accent-[var(--accent)]"
        />
        Lembrar de mim
      </label>
      {error ? <p className="text-sm text-status-bad">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-[var(--radius)] bg-accent px-3 py-2 text-sm text-accent-fg disabled:opacity-60"
      >
        Entrar
      </button>
    </form>
  );
}
