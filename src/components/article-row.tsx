import type { Article } from "@/lib/api/articles";
import { ArticleSource } from "@/components/article-source";
import {
  formatCivilDatePt,
  formatInstantInSaoPaulo,
} from "@/lib/dates/sao-paulo";
import { ArticleMention } from "@/components/article-mention";
import { ArticleSummary } from "@/components/article-summary";

export function ArticleRow({ article }: { article: Article }) {
  return (
    <article className="border-b border-border px-4 py-5 last:border-b-0 sm:px-6">
      <ArticleSource name={article.source_name} icon={article.source_icon} />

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
      <ArticleMention article={article} />

      <div className="mt-3">
        <ArticleSummary article={article} />
      </div>

      <p className="mt-3 text-xs text-text-muted">
        {article.search_result_date
          ? `Data do clipping ${formatCivilDatePt(article.search_result_date)} · `
          : "Sem data indicada na busca · "}
        Descoberta {formatInstantInSaoPaulo(article.first_discovered_at)}
      </p>
    </article>
  );
}
