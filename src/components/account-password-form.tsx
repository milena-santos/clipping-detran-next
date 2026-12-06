"use client";

import { FormEvent, useState } from "react";
import { changePassword } from "@/lib/api/me";
import { ApiError } from "@/lib/api/errors";
import { PasswordField } from "@/components/password-field";

function passwordError(error: unknown) {
  if (!(error instanceof ApiError)) {
    return "Não foi possível trocar a senha.";
  }
  if (error.status === 401) {
    return "Sessão expirada. Entre novamente.";
  }
  if (error.status !== 400) {
    return "Não foi possível trocar a senha.";
  }
  const body = error.body;
  if (typeof body !== "object" || body === null) {
    return "Não foi possível trocar a senha. Confira os campos.";
  }
  const record = body as Record<string, unknown>;
  if (record.current_password) {
    return "Senha atual incorreta.";
  }
  if (record.new_password) {
    return "A nova senha não atende às regras. Use uma senha mais forte.";
  }
  return "Não foi possível trocar a senha. Confira os campos.";
}

export function AccountPasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) {
      return;
    }
    setFeedback("");
    setError("");
    if (newPassword !== confirmPassword) {
      setError("A confirmação não coincide com a nova senha.");
      return;
    }
    setSaving(true);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback("Senha atualizada.");
    } catch (caught) {
      setError(passwordError(caught));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="min-w-0 rounded-sm border border-border bg-surface p-4 sm:p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-medium text-text">Trocar senha</h2>
          <p className="text-sm text-text-muted">
            Informe a senha atual e a nova. A sessão continua aberta após a
            troca.
          </p>
        </div>
        <PasswordField
          label="Senha atual"
          name="current_password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
          required
        />
        <PasswordField
          label="Nova senha"
          name="new_password"
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          required
        />
        <PasswordField
          label="Confirmar nova senha"
          name="confirm_password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          required
        />
        {error ? <p className="text-sm text-status-bad">{error}</p> : null}
        {feedback ? <p className="text-sm text-status-ok">{feedback}</p> : null}
        <button
          type="submit"
          disabled={saving}
          className="rounded-[var(--radius)] bg-primary px-3 py-2 text-sm text-accent-fg disabled:opacity-60"
        >
          Trocar senha
        </button>
      </form>
    </section>
  );
}
