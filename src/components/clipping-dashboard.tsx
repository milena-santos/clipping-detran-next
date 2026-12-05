"use client";

import { useCallback, useState } from "react";
import { CollectionLauncher } from "@/components/collection-launcher";
import { DayClipping } from "@/components/day-clipping";
import { invalidateArticles } from "@/lib/api/articles";

export function ClippingDashboard() {
  const [round, setRound] = useState<{
    id: string;
    date?: string | null;
  } | null>(null);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    invalidateArticles();
    setRevision((current) => current + 1);
  }, []);

  return (
    <div className="space-y-4">
      <CollectionLauncher
        onFinished={refresh}
        onShowRound={(id, date) => setRound({ id, date })}
      />
      <DayClipping
        key={round?.id ?? "clipping"}
        revision={revision}
        round={round}
        onCloseRound={() => setRound(null)}
      />
    </div>
  );
}
