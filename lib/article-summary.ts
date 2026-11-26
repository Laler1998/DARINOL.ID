import type { TopicArticle } from "@/lib/types";

type SummaryLinkArticle = Pick<
  TopicArticle,
  "slug" | "title" | "source" | "url" | "publishedAt" | "description"
>;

export function articleSummaryHref(article: SummaryLinkArticle) {
  if (
    !article.slug ||
    !article.title ||
    !article.source ||
    !article.url ||
    article.title.length > 300 ||
    article.source.length > 120 ||
    article.url.length > 2048
  ) {
    return article.url;
  }

  const params = new URLSearchParams({
    title: article.title,
    source: article.source,
    url: article.url,
  });

  if (article.description) params.set("description", article.description.slice(0, 600));
  if (article.publishedAt) params.set("publishedAt", article.publishedAt.slice(0, 64));

  return `/artikel/${encodeURIComponent(article.slug)}?${params.toString()}`;
}
