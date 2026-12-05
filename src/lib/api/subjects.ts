import { apiRequest } from "@/lib/api/client";
import type { SearchQuery } from "@/lib/api/search-queries";

export type SearchSubject = {
  id: string;
  name: string;
  context: string;
  queries: SearchQuery[];
};

export type SubjectInput = { name: string; context: string };

export function listSubjects() {
  return apiRequest<SearchSubject[]>("/api/v1/search-subjects/");
}

export function suggestSubjectTerms(input: SubjectInput) {
  return apiRequest<{ terms: string[] }>(
    "/api/v1/search-subjects/suggestions/",
    {
      method: "POST",
      body: input,
    },
  );
}

export function createSubject(input: SubjectInput, terms: string[]) {
  return apiRequest<SearchSubject>("/api/v1/search-subjects/", {
    method: "POST",
    body: { ...input, terms },
  });
}
