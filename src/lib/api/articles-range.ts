import {
  listArticles,
  type Article,
  type MentionStatus,
} from "@/lib/api/articles";
import { eachCivilDateInRange } from "@/lib/dates/sao-paulo";

const MAX_RANGE_DAYS = 7;

async function listArticlesForDay(day: string, subjectId: string) {
  const articles: Article[] = [];
  let page = 1;
  while (true) {
    const response = await listArticles({
      clippingOn: day,
      subjectId,
      page,
      mentionStatus: "all",
    });
    articles.push(...response.results);
    if (!response.next) {
      return articles;
    }
    page += 1;
  }
}

export type MentionBoard = Record<MentionStatus, Article[]>;

export function emptyMentionBoard(): MentionBoard {
  return {
    matched: [],
    not_matched: [],
    unverified: [],
  };
}

export async function listArticlesInRange(
  from: string,
  to: string,
  subjectId: string,
): Promise<MentionBoard> {
  const days = eachCivilDateInRange(from, to);
  if (days.length > MAX_RANGE_DAYS) {
    throw new Error(`Intervalo máximo de ${MAX_RANGE_DAYS} dias.`);
  }

  const board = emptyMentionBoard();
  const seen = new Set<string>();
  const articlesByDay = await Promise.all(
    days.map((day) => listArticlesForDay(day, subjectId)),
  );
  for (const article of articlesByDay.reverse().flat()) {
    if (seen.has(article.id)) {
      continue;
    }
    seen.add(article.id);
    board[article.mention_status].push(article);
  }

  return board;
}

export function maxRangeDays() {
  return MAX_RANGE_DAYS;
}
