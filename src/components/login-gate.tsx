"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthToken } from "@/lib/auth/session";
import { LoginForm } from "@/components/login-form";

export function LoginGate() {
  const router = useRouter();
  const token = useAuthToken();

  useEffect(() => {
    if (!token) {
      return;
    }
    router.replace("/");
  }, [token, router]);

  if (token) {
    return null;
  }

  return (
    <div className="w-full max-w-sm rounded-[var(--radius)] border border-border bg-surface p-6 shadow-none">
      <div className="mb-6 text-center">
        <p className="text-sm text-text-muted">Detran-MG</p>
        <h1 className="font-display mt-1 text-4xl leading-none text-text">
          Farol
        </h1>
        <p className="mt-2 text-sm text-text-muted">Sistema de clipping</p>
      </div>
      <LoginForm />
      <p className="mt-6 text-center text-xs text-text-muted">
        Desenvolvido por Marte Creative Works
      </p>
    </div>
  );
}
