"use client";

import { useEffect, useState } from "react";
import type { CollectionEvent } from "@/lib/api/collections";
import { describeCollectionEvent } from "@/lib/articles/collection-event";

function formatElapsed(seconds: number) {
  if (seconds < 60) {
    return `${seconds}s`;
  }
  return `${Math.floor(seconds / 60)}min ${seconds % 60}s`;
}

export function CollectionCurrentStep({
  event,
  position,
}: {
  event: CollectionEvent;
  position?: CollectionEvent["detail"];
}) {
  const [now, setNow] = useState(Date.now);
  const elapsed = Math.max(
    0,
    Math.floor((now - Date.parse(event.created_at)) / 1000),
  );
  const delayed = elapsed >= (event.detail.wait_seconds ?? 0) + 45;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-1 rounded-sm border border-border bg-surface px-4 py-3 text-sm">
      <div className="flex flex-wrap justify-between gap-x-4 text-xs text-text-muted">
        <span>
          {position?.index && position.total
            ? `Matéria ${position.index} de ${position.total} nesta etapa`
            : "Última etapa registrada"}
        </span>
        <span>Atualização há {formatElapsed(elapsed)}</span>
      </div>
      {event.detail.title && (
        <p className="break-words font-medium text-text">
          {event.detail.title}
        </p>
      )}
      <p className="text-text-muted">{describeCollectionEvent(event)}</p>
      {delayed && (
        <p className="text-xs text-status-warn">
          Ainda não chegou outra atualização. A tela continua consultando o
          progresso.
        </p>
      )}
    </div>
  );
}
