"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/api/auth";
import { readUsername } from "@/lib/auth/token";
import { IconChevronDown } from "@/components/icons";
import { ThemeSwitch } from "@/components/theme-switch";

type UserMenuProps = {
  collapsed: boolean;
};

function initialFromUsername(username: string | null) {
  if (!username) {
    return "?";
  }
  return username.slice(0, 1).toUpperCase();
}

export function UserMenu({ collapsed }: UserMenuProps) {
  const router = useRouter();
  const popupId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const username = readUsername();

  useEffect(() => {
    if (!open) {
      return;
    }

    function onPointerDown(event: MouseEvent) {
      const root = rootRef.current;
      if (!root) {
        return;
      }
      if (root.contains(event.target as Node)) {
        return;
      }
      setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  async function onLogout() {
    if (leaving) {
      return;
    }
    setLeaving(true);
    setOpen(false);
    await logout();
    router.replace("/login");
  }

  const menuPosition = collapsed
    ? "sm:left-full sm:bottom-0 sm:ml-2 sm:right-auto"
    : "sm:bottom-full sm:left-0 sm:mb-2";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        title={username ?? "Conta"}
        onClick={() => setOpen((current) => !current)}
        className={
          collapsed
            ? "relative flex h-9 w-9 items-center justify-center rounded-[var(--radius)] text-text hover:bg-surface-2"
            : "flex w-full items-center gap-2 rounded-[var(--radius)] py-2 text-text hover:bg-surface-2 sm:px-2"
        }
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface-2 text-sm font-medium">
          {initialFromUsername(username)}
        </span>
        {collapsed ? (
          <IconChevronDown
            className={`absolute -bottom-0.5 -right-0.5 rounded-full bg-surface text-text-muted transition-transform ${open ? "rotate-180" : ""}`}
          />
        ) : (
          <>
            <span className="hidden min-w-0 flex-1 truncate text-left text-sm sm:block">
              {username ?? "Conta"}
            </span>
            <IconChevronDown
              className={`shrink-0 text-text-muted transition-transform ${open ? "rotate-180" : ""}`}
            />
          </>
        )}
      </button>
      {open ? (
        <div
          id={popupId}
          className={`absolute right-0 z-20 min-w-40 rounded-sm border border-border bg-surface py-1 ${menuPosition}`}
        >
          {username ? (
            <p className="border-b border-border px-3 py-2 text-xs text-text-muted">
              {username}
            </p>
          ) : null}
          <Link
            href="/conta"
            onClick={() => setOpen(false)}
            className="block w-full px-3 py-2 text-left text-sm text-text hover:bg-surface-2"
          >
            Conta
          </Link>
          <ThemeSwitch />
          <button
            type="button"
            onClick={onLogout}
            disabled={leaving}
            className="block w-full px-3 py-2 text-left text-sm text-text disabled:opacity-60 hover:bg-surface-2"
          >
            Sair
          </button>
        </div>
      ) : null}
    </div>
  );
}
