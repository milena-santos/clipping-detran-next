"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconClock,
  IconColumns,
  IconNewspaper,
  IconPanelLeft,
  IconSearch,
} from "@/components/icons";
import { UserMenu } from "@/components/user-menu";

type AppSidebarProps = {
  collapsed: boolean;
  onToggle: () => void;
};

const iconHit =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)]";

function navClass(active: boolean, collapsed: boolean) {
  if (collapsed) {
    if (active) {
      return `${iconHit} bg-surface-2 text-text`;
    }
    return `${iconHit} text-text-muted hover:bg-surface-2 hover:text-text`;
  }
  if (active) {
    return "flex h-9 w-9 items-center justify-center gap-3 rounded-sm bg-surface-2 text-sm font-medium text-text sm:h-auto sm:w-auto sm:justify-start sm:px-3 sm:py-2";
  }
  return "flex h-9 w-9 items-center justify-center gap-3 rounded-sm text-sm text-text-muted hover:bg-surface-2 hover:text-text sm:h-auto sm:w-auto sm:justify-start sm:px-3 sm:py-2";
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const pathname = usePathname();
  const clippingActive = pathname === "/";
  const overviewActive = pathname === "/visao-geral";
  const queriesActive = pathname === "/consultas";
  const scheduleActive = pathname === "/agendamento";

  return (
    <aside
      className={`sticky top-0 z-30 flex w-full shrink-0 items-center border-b border-border bg-surface px-4 transition-[width] duration-200 sm:h-dvh sm:flex-col sm:items-stretch sm:border-r sm:border-b-0 sm:px-0 ${
        collapsed ? "sm:w-[72px]" : "sm:w-56"
      }`}
    >
      <div
        className={`flex items-center py-3 sm:border-b sm:border-border sm:px-3 sm:py-4 ${
          collapsed ? "justify-center" : "justify-between gap-2"
        }`}
      >
        <p
          className={`font-display text-2xl leading-none text-text ${collapsed ? "sm:hidden" : ""}`}
        >
          Farol
        </p>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
          title={collapsed ? "Expandir menu" : "Recolher menu"}
          className={`${iconHit} hidden text-text-muted hover:bg-surface-2 hover:text-text sm:flex`}
        >
          <IconPanelLeft />
        </button>
      </div>

      <nav
        className={`flex flex-1 justify-end gap-1 py-2 sm:flex-col sm:justify-start sm:px-2 ${collapsed ? "sm:items-center" : ""}`}
      >
        <Link
          href="/"
          aria-label="Clipping do dia"
          title="Clipping do dia"
          className={navClass(clippingActive, collapsed)}
        >
          <IconNewspaper />
          {collapsed ? null : (
            <span className="hidden sm:inline">Clipping do dia</span>
          )}
        </Link>
        <Link
          href="/visao-geral"
          aria-label="Visão geral"
          title="Visão geral"
          className={navClass(overviewActive, collapsed)}
        >
          <IconColumns />
          {collapsed ? null : (
            <span className="hidden sm:inline">Visão geral</span>
          )}
        </Link>
        <Link
          href="/consultas"
          aria-label="Consultas"
          title="Consultas"
          className={navClass(queriesActive, collapsed)}
        >
          <IconSearch />
          {collapsed ? null : (
            <span className="hidden sm:inline">Consultas</span>
          )}
        </Link>
        <Link
          href="/agendamento"
          aria-label="Agendamento"
          title="Agendamento"
          className={navClass(scheduleActive, collapsed)}
        >
          <IconClock />
          {collapsed ? null : (
            <span className="hidden sm:inline">Agendamento</span>
          )}
        </Link>
      </nav>

      <div
        className={`ml-1 py-1 sm:ml-0 sm:border-t sm:border-border sm:p-2 ${collapsed ? "flex justify-center" : ""}`}
      >
        <UserMenu collapsed={collapsed} />
      </div>
    </aside>
  );
}
