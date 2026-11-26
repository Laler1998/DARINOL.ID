export type BeritaIndoArticle = {
  source: { name: string };
  title: string;
  description: string | null;
  url: string;
  image: string | null;
  publishedAt: string | null;
};

const feeds = [
  { path: "cnn-news", source: "CNN Indonesia" },
  { path: "cnbc-news", source: "CNBC Indonesia" },
  { path: "republika-news", source: "Republika" },
  { path: "tempo-news", source: "Tempo" },
  { path: "antara-news/terkini", source: "Antara News" },
  { path: "kumparan-news", source: "Kumparan" },
  { path: "okezone-news", source: "Okezone" },
  { path: "bbc-news", source: "BBC Indonesia" },
  { path: "voa", source: "VOA Indonesia" },
] as const;

export const beritaIndoSourceNames = feeds.map((feed) => feed.source);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeHttpUrl(value: unknown) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function readImage(value: unknown) {
  if (typeof value === "string") return safeHttpUrl(value);
  if (!isRecord(value)) return null;
  return safeHttpUrl(value.large) ?? safeHttpUrl(value.small);
}

export function normalizeBeritaIndoPayload(payload: unknown, sourceName: string): BeritaIndoArticle[] {
  if (!isRecord(payload) || payload.code !== 200 || !Array.isArray(payload.data)) return [];

  return payload.data.slice(0, 12).flatMap((value): BeritaIndoArticle[] => {
    if (!isRecord(value) || typeof value.title !== "string" || !value.title.trim()) return [];
    const url = safeHttpUrl(value.link);
    if (!url) return [];

    const description = [
      value.contentSnippet,
      value.contentSnippetEncoded,
      value.description,
      value["content:encodedSnippet"],
      value.content,
      value["content:encoded"],
    ].find((entry): entry is string => typeof entry === "string" && entry.trim().length > 0) ?? null;

    return [{
      source: { name: sourceName },
      title: value.title.trim(),
      description: description?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 500) ?? null,
      url,
      image: readImage(value.image) ?? (isRecord(value.enclosure) ? safeHttpUrl(value.enclosure.url) : null),
      publishedAt: typeof value.isoDate === "string" ? value.isoDate : null,
    }];
  });
}

async function fetchFeed(path: string, sourceName: string): Promise<BeritaIndoArticle[]> {
  const response = await fetch(`https://berita-indo-api.vercel.app/v1/${path}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Darinol Trend Dashboard/0.1",
    },
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Berita Indo ${sourceName} returned ${response.status}`);
  }

  return normalizeBeritaIndoPayload(await response.json(), sourceName);
}

export async function fetchBeritaIndoArticles(): Promise<BeritaIndoArticle[]> {
  const results = await Promise.allSettled(
    feeds.map((feed) => fetchFeed(feed.path, feed.source)),
  );

  return results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
}
