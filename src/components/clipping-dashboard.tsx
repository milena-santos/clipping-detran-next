"use client";

import { useCallback, useState } from "react";
import { CollectionLauncher } from "@/components/collection-launcher";
import { DayClipping } from "@/components/day-clipping";
import { invalidateArticles } from "@/lib/api/articles";

export function ClippingDashboard() {
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    invalidateArticles();
    setRevision((current) => current + 1);
  }, []);

  return (
    <div className="space-y-4">
      <CollectionLauncher onFinished={refresh} />
      <DayClipping revision={revision} />
    </div>
  );
}
