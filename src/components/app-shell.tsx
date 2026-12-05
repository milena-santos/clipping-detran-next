"use client";

import { useSyncExternalStore } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SubjectProvider } from "@/components/subject-context";

const SIDEBAR_KEY = "farol.sidebar.collapsed";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("farol-sidebar", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("farol-sidebar", onStoreChange);
  };
}

function readCollapsed() {
  return window.localStorage.getItem(SIDEBAR_KEY) === "1";
}

function getServerSnapshot() {
  return false;
}

function toggleCollapsed() {
  const next = !readCollapsed();
  window.localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
  window.dispatchEvent(new Event("farol-sidebar"));
}

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const collapsed = useSyncExternalStore(
    subscribe,
    readCollapsed,
    getServerSnapshot,
  );

  return (
    <div className="flex min-h-screen flex-col bg-bg sm:flex-row">
      <AppSidebar collapsed={collapsed} onToggle={toggleCollapsed} />
      <main className="min-w-0 flex-1 overflow-auto px-4 py-6 sm:px-6">
        <SubjectProvider>{children}</SubjectProvider>
      </main>
    </div>
  );
}
