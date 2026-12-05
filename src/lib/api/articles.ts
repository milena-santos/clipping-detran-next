import { apiRequest } from "@/lib/api/client";
import { readToken } from "@/lib/auth/token";

const CACHE_TTL_MS = 30_000;
const CACHE_LIMIT = 60;

export type SummaryStatus =
  "pending" | "processing" | "completed" | "unavailable" | "failed";

export type MentionStatus = "matched" | "not_matched" | "unverified";

export type Article = {
  id: string;
  title: string;
  source_name: string;
  source_icon: string | null;
  url: string;
  search_result_date: string | null;
  first_discovered_at: string;
  summary: string | null;
  summary_status: SummaryStatus;
  summary_error: string | null;
  mention_status: MentionStatus;
  mention_evidence: { text: string; location: "title" | "body" } | null;
};

type ArticleSummary = Pick<
  Article,
  "summary" | "summary_status" | "summary_error"
>;

export function getArticleSummary(id: string) {
  return apiRequest<ArticleSummary>(`/api/v1/articles/${id}/summary/`);
}

export async function generateArticleSummary(id: string) {
  try {
    return await apiRequest<ArticleSummary>(`/api/v1/articles/${id}/summary/`, {
      method: "POST",
    });
  } finally {
    invalidateArticles();
  }
}

export type ArticleListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Article[];
};

type ArticleRequest = {
  response: Promise<ArticleListResponse>;
  expiresAt: number;
};

const articleRequests = new Map<string, ArticleRequest>();
let cacheToken: string | null = null;

export function invalidateArticles() {
  articleRequests.clear();
}

export type ListArticlesParams = {
  clippingOn?: string;
  collectionJobId?: string;
  firstDiscoveredOn?: string;
  subjectId?: string;
  page?: number;
  mentionStatus?: MentionStatus | "all";
  summaryStatus?: SummaryStatus;
};

function buildQuery(params: ListArticlesParams): string {
  const query = new URLSearchParams();
  if (params.clippingOn) {
    query.set("clipping_on", params.clippingOn);
  }
  if (params.collectionJobId) {
    query.set("collection_job_id", params.collectionJobId);
  }
  if (params.firstDiscoveredOn) {
    query.set("first_discovered_on", params.firstDiscoveredOn);
  }
  if (params.subjectId) {
    query.set("subject_id", params.subjectId);
  }
  if (params.page !== undefined) {
    query.set("page", String(params.page));
  }
  if (params.mentionStatus !== undefined) {
    if (params.mentionStatus !== "all") {
      query.set("mention_status", params.mentionStatus);
    }
  }
  if (params.summaryStatus !== undefined) {
    query.set("summary_status", params.summaryStatus);
  }
  return query.toString();
}

export function listArticles(params: ListArticlesParams) {
  const token = readToken();
  const path = `/api/v1/articles/?${buildQuery(params)}`;
  if (cacheToken !== token) {
    invalidateArticles();
    cacheToken = token;
  }
  if (!token) {
    return apiRequest<ArticleListResponse>(path, { token });
  }

  const cached = articleRequests.get(path);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.response;
  }

  articleRequests.delete(path);
  if (articleRequests.size >= CACHE_LIMIT) {
    const oldest = articleRequests.keys().next();
    if (!oldest.done) {
      articleRequests.delete(oldest.value);
    }
  }

  const request: ArticleRequest = {
    expiresAt: Infinity,
    response: apiRequest<ArticleListResponse>(path, { token }).then(
      (response) => {
        request.expiresAt = Date.now() + CACHE_TTL_MS;
        return response;
      },
      (error: unknown) => {
        if (articleRequests.get(path) === request) {
          articleRequests.delete(path);
        }
        throw error;
      },
    ),
  };
  articleRequests.set(path, request);
  return request.response;
}
