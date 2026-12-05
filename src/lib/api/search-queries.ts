import { apiRequest } from "@/lib/api/client";

export type SearchQuery = {
  id: string;
  subject: string;
  term: string;
  provider: string;
  lookback_days: number;
  active: boolean;
};

export function createSearchQuery(subject: string, term: string) {
  return apiRequest<SearchQuery>("/api/v1/search-queries/", {
    method: "POST",
    body: { subject, term },
  });
}

export function setSearchQueryActive(id: string, active: boolean) {
  return apiRequest<SearchQuery>(`/api/v1/search-queries/${id}/`, {
    method: "PATCH",
    body: { active },
  });
}
