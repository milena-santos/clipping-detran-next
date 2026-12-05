import Link from "next/link";
import { ScheduleForm } from "@/components/schedule-form";
import { ScheduleCoverage } from "@/components/schedule-coverage";

export default function SchedulePage() {
  return (
    <div className="max-w-6xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display text-3xl text-text">Agendamento</h1>
          <p className="text-sm text-text-muted">
            A coleta diária roda no servidor, mesmo com o Farol fechado.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-sm border border-border bg-surface px-3 py-2 text-sm text-accent hover:bg-surface-2"
        >
          Ir para Buscar agora
        </Link>
      </header>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <ScheduleForm />
        <ScheduleCoverage />
      </div>
    </div>
  );
}
