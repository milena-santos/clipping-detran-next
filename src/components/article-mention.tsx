import type { Article } from "@/lib/api/articles";
import { mentionStatusLabel } from "@/lib/articles/labels";

export function ArticleMention({ article }: { article: Article }) {
  const evidence = article.mention_evidence;

  return (
    <p className="mt-2 text-xs break-words text-text-muted">
      <span className="font-medium">
        {mentionStatusLabel(article.mention_status)}
      </span>
      {evidence && (
        <span>
          {" · "}
          <q>{evidence.text}</q>{" "}
          {evidence.location === "title" ? "no título" : "no corpo"}
        </span>
      )}
    </p>
  );
}
