import { apiRequest } from "@/lib/api/client";

export type JobStatus =
  | "pending"
  | "running"
  | "succeeded"
  | "partial"
  | "failed"
  | "no_active_queries";
export type JobPhase = "queued" | "collecting" | "summarizing" | "done";

export type CollectionEvent = {
  id: number;
  created_at: string;
  stage: "collect" | "summarize";
  message: string;
  detail: {
    status?: string;
    step?: string;
    title?: string;
    index?: number;
    total?: number;
    wait_seconds?: number;
  };
};

type AcceptedJob = {
  id: string;
  subject_ids: string[];
  requested_date?: string | null;
  status: JobStatus;
  phase: JobPhase;
};

export type CollectionJob = AcceptedJob & {
  events: CollectionEvent[];
  error: string;
  collection_result: {
    queries_succeeded: number;
    queries_failed: number;
    results_received: number;
    articles_linked: number;
    articles_new: number;
  } | null;
};

export function startCollection(subjectIds: string[], requestedDate: string) {
  return apiRequest<AcceptedJob>("/api/v1/collections/", {
    method: "POST",
    body: { subject_ids: subjectIds, requested_date: requestedDate },
  });
}

export function getCollection(id: string, afterEvent = 0) {
  return apiRequest<CollectionJob>(
    `/api/v1/collections/${id}/?after_event=${afterEvent}`,
  );
}
