import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  articleSlug,
  fetchRssArticles,
  findRssArticle,
  isRssSource,
  matchesArticleSlug,
  type NormalizedRssArticle,
} from "@/lib/rss";
import { BRAND_NAME } from "@/lib/brand";
import { isLowQualityHeadline } from "@/lib/news-quality";
import { articleSummaryHref } from "@/lib/article-summary";
import { siteUrl } from "@/lib/site-url";
import { ArticleNewsPanel } from "@/components/article-news-panel";
import "@/components/darinol.css";
import "./article-page.css";

type ArticleSearchParams = {
  title?: string | string[];
  source?: string | string[];
  url?: string | string[];
  description?: string | string[];
  publishedAt?: string | string[];
};

function firstSearchValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : null;
}

function articleFromSearchParams(slug: string, params: ArticleSearchParams): NormalizedRssArticle | null {
  const title = firstSearchValue(params.title)?.trim();
  const source = firstSearchValue(params.source)?.trim();
  const rawUrl = firstSearchValue(params.url);
  if (!title || !source || !rawUrl || title.length > 300 || source.length > 120 || rawUrl.length > 2048) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;

  const article: NormalizedRssArticle = {
    title,
    source: { name: source },
    url: url.toString(),
    description: firstSearchValue(params.description)?.slice(0, 600) ?? null,
    image: null,
    publishedAt: firstSearchValue(params.publishedAt)?.slice(0, 64) ?? null,
  };

  return isRssSource(source) && matchesArticleSlug(article, slug) ? article : null;
}

async function findArticleForPage(slug: string) {
  try {
    return await findRssArticle(slug);
  } catch (error) {
    console.error("Could not load the requested article from RSS feeds.", error);
    return null;
  }
}

function formatDate(value: string | null) {
  if (!value) return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(date);
}

function compactSummary(value: string | null, source: string) {
  const text = value?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return `Ringkasan berita dari ${source} di ${BRAND_NAME}.`;
  if (text.length <= 220) return text;

  return `${text.slice(0, 217).replace(/\s+\S*$/, "")}...`;
}

function articleImageUrl(article: NormalizedRssArticle) {
  if (!article.image) return `${siteUrl}/darinol-og.png`;

  try {
    return new URL(article.image, article.url ?? siteUrl).toString();
  } catch {
    return `${siteUrl}/darinol-og.png`;
  }
}

function otherArticles(article: NormalizedRssArticle, articles: NormalizedRssArticle[]) {
  const words = new Set(
    (article.title ?? "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 3),
  );

  const candidates = articles
    .filter((candidate) => candidate.url && candidate.title && candidate.url !== article.url && !isLowQualityHeadline(candidate.title, candidate.source.name, candidate.url))
    .map((candidate) => {
      const sharedWords = (candidate.title ?? "")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => words.has(word)).length;
      const sameSource = candidate.source.name === article.source.name ? 1 : 0;
      const publishedAt = candidate.publishedAt ? Date.parse(candidate.publishedAt) : 0;

      return { candidate, score: sharedWords * 2 + sameSource, publishedAt: Number.isNaN(publishedAt) ? 0 : publishedAt };
    });

  const relevant = candidates
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.publishedAt - a.publishedAt);
  const recent = [...candidates].sort((a, b) => b.publishedAt - a.publishedAt);
  const seenUrls = new Set<string>();

  return [...relevant, ...recent]
    .filter(({ candidate }) => {
      if (!candidate.url || seenUrls.has(candidate.url)) return false;
      seenUrls.add(candidate.url);
      return true;
    })
    .slice(0, 8)
    .map(({ candidate }) => candidate);
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<ArticleSearchParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const article = articleFromSearchParams(slug, query) ?? await findArticleForPage(slug);

  if (!article?.title || isLowQualityHeadline(article.title, article.source.name, article.url)) {
    return {
      title: "Artikel tidak ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const description = compactSummary(article.description, article.source.name);
  const canonical = `${siteUrl}/artikel/${articleSlug(article.title, article.source.name)}`;

  return {
    title: article.title,
    description,
    robots: { index: false, follow: true },
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.title,
      description,
      siteName: BRAND_NAME,
      locale: "id_ID",
      publishedTime: article.publishedAt ?? undefined,
      authors: [article.source.name],
      images: [{
        url: articleImageUrl(article),
        width: 1200,
        height: 630,
        alt: article.title,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [articleImageUrl(article)],
    },
  };
}

export default async function ArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<ArticleSearchParams>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const queryArticle = articleFromSearchParams(slug, query);
  const [article, articles] = await Promise.all([
    queryArticle ? Promise.resolve(queryArticle) : findArticleForPage(slug),
    fetchRssArticles().catch((error: unknown) => {
      console.error("Could not load other articles.", error);
      return [];
    }),
  ]);

  if (!article?.title || !article.url || isLowQualityHeadline(article.title, article.source.name, article.url)) notFound();

  const publishedDate = formatDate(article.publishedAt);
  const canonical = `${siteUrl}/artikel/${articleSlug(article.title, article.source.name)}`;
  const description = compactSummary(article.description, article.source.name);
  const otherNews = otherArticles(article, articles);
  const articleImage = articleImageUrl(article);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description,
    image: [articleImage],
    datePublished: article.publishedAt ?? undefined,
    dateModified: article.publishedAt ?? undefined,
    author: {
      "@type": "Organization",
      name: article.source.name,
    },
    publisher: {
      "@type": "Organization",
      name: BRAND_NAME,
      url: siteUrl,
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/darinol-icon.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonical,
    },
    isBasedOn: article.url,
  };

  return (
    <main className="dn-root dn-article-root">
      <div className="dn-orb dn-orb-1" aria-hidden="true" />
      <div className="dn-orb dn-orb-2" aria-hidden="true" />
      <header className="dn-header dn-article-header">
        <div className="dn-wrap dn-header-in">
          <a href="/" className="dn-logo">
            Darinol<span className="dn-accent">.</span>
          </a>
          <a href="/" className="dn-btn dn-glass dn-btn-sm dn-article-back">
            ← Kembali ke radar
          </a>
        </div>
      </header>

      <div className="dn-wrap dn-article-wrap">
        <nav aria-label="Breadcrumb" className="dn-article-breadcrumb">
          <a href="/">Radar</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Ringkasan berita</span>
        </nav>

        <div className="dn-article-grid">
          <article className="dn-glass dn-article-card" data-scroll-reveal>
            <div className="dn-article-eyebrow">
              <span className="dn-article-pill"><span className="dn-dot" />Ringkasan berita</span>
              <span className="dn-article-source-name">{article.source.name}</span>
            </div>
            <h1 className="dn-article-title">{article.title}</h1>
            <div className="dn-article-meta">
              <span>Darinol Radar</span>
              {publishedDate ? (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={article.publishedAt ?? undefined}>Dipublikasikan {publishedDate}</time>
                </>
              ) : null}
            </div>

            <section
              aria-label="Ringkasan artikel"
              className="dn-article-summary"
              data-scroll-reveal
            >
              <p className="dn-article-label"><span className="dn-dot" />Inti berita</p>
              <p className="dn-article-summary-text">{description}</p>
            </section>

            <p className="dn-article-disclaimer">
              Ringkasan singkat dari feed publik. {BRAND_NAME} tidak menyalin artikel penuh;
              buka sumber asli untuk membaca laporan selengkapnya.
            </p>
            <div className="dn-article-actions">
              <a href={article.url} target="_blank" rel="noopener noreferrer" className="dn-btn dn-btn-primary">
                Baca lengkap di {article.source.name} <span aria-hidden="true">↗</span>
              </a>
              <a href="/" className="dn-btn dn-glass">Temukan tren lainnya</a>
            </div>
          </article>

          <ArticleNewsPanel>
            <section aria-labelledby="other-news" className="dn-glass dn-article-related" data-scroll-reveal>
              <div className="dn-article-related-heading">
                <div>
                  <p className="dn-article-label">Lanjutkan membaca</p>
                  <h2 id="other-news">Berita lainnya</h2>
                </div>
                {otherNews.length ? <span>{otherNews.length} berita</span> : null}
              </div>
              {otherNews.length ? (
                <div className="dn-article-related-list">
                  {otherNews.map((otherArticle) => (
                    <a
                      key={`${otherArticle.source.name}-${otherArticle.url}`}
                      href={articleSummaryHref({
                        slug: articleSlug(otherArticle.title ?? "", otherArticle.source.name),
                        title: otherArticle.title ?? "",
                        source: otherArticle.source.name,
                        url: otherArticle.url ?? "",
                        description: otherArticle.description,
                        publishedAt: otherArticle.publishedAt,
                      })}
                      className="dn-article-related-link"
                    >
                      <span className="dn-article-related-source">{otherArticle.source.name}</span>
                      <span className="dn-article-related-title">{otherArticle.title}</span>
                      <span className="dn-article-related-meta">
                        {formatDate(otherArticle.publishedAt) ?? "Berita terbaru"}
                      </span>
                      <span className="dn-article-related-cta">Baca ringkasan <span aria-hidden="true">→</span></span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="dn-article-related-empty">Belum ada berita lain yang tersedia saat ini.</p>
              )}
            </section>
          </ArticleNewsPanel>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </main>
  );
}
