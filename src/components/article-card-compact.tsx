import type { Article } from "@/lib/api/articles";
import { ArticleSource } from "@/components/article-source";
import { ArticleSummary } from "@/components/article-summary";
import { ArticleMention } from "@/components/article-mention";

type ArticleCardCompactProps = {
  article: Article;
};

export function ArticleCardCompact({ article }: ArticleCardCompactProps) {
  return (
    <article className="rounded-[var(--radius)] border border-border bg-surface p-3">
      <ArticleSource name={article.source_name} icon={article.source_icon} />
      <h3 className="mt-1 text-sm font-medium leading-snug">
        <a
          href={article.url}
          target="_blank"
          rel="noreferrer"
          className="text-text hover:text-accent hover:underline"
        >
          {article.title}
        </a>
      </h3>
      <ArticleMention article={article} />
      <div className="mt-2">
        <ArticleSummary article={article} compact />
      </div>
    </article>
  );
}
