import { apiRequest } from "@/lib/api/client";

export type SearchQuery = {
  id: string;
  subject: string;
  term: string;
  provider: string;
  lookback_days: number;
  active: boolean;
  verify_mention: boolean;
};

export function createSearchQuery(subject: string, term: string) {
  return apiRequest<SearchQuery>("/api/v1/search-queries/", {
    method: "POST",
    body: { subject, term },
  });
}

export function updateSearchQuery(
  id: string,
  changes: Partial<Pick<SearchQuery, "active" | "verify_mention">>,
) {
  return apiRequest<SearchQuery>(`/api/v1/search-queries/${id}/`, {
    method: "PATCH",
    body: changes,
  });
}
