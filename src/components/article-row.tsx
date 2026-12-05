import type { Article } from "@/lib/api/articles";
import { ArticleSource } from "@/components/article-source";
import { formatInstantInSaoPaulo } from "@/lib/dates/sao-paulo";
import { mentionStatusLabel } from "@/lib/articles/labels";
import { ArticleSummary } from "@/components/article-summary";

type ArticleRowProps = {
  article: Article;
  showMention: boolean;
};

export function ArticleRow({ article, showMention }: ArticleRowProps) {
  return (
    <article className="border-b border-border px-4 py-5 last:border-b-0 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <ArticleSource name={article.source_name} icon={article.source_icon} />
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {showMention ? (
            <span className="text-text-muted">{mentionStatusLabel(article.mention_status)}</span>
          ) : null}
        </div>
      </div>

      <h3 className="mt-2 text-lg font-medium leading-snug">
        <a
          href={article.url}
          target="_blank"
          rel="noreferrer"
          className="text-text hover:text-accent hover:underline"
        >
          {article.title}
        </a>
      </h3>

      <div className="mt-3">
        <ArticleSummary article={article} />
      </div>

      <p className="mt-3 text-xs text-text-muted">
        Descoberta {formatInstantInSaoPaulo(article.first_discovered_at)}
        {article.published_at
          ? ` · Publicação ${formatInstantInSaoPaulo(article.published_at)}`
          : null}
      </p>
    </article>
  );
}
