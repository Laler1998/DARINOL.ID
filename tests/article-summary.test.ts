import { describe, expect, it } from "vitest";
import { articleSummaryHref } from "@/lib/article-summary";

describe("articleSummaryHref", () => {
  it("carries the source article data needed for a reliable summary page", () => {
    const href = articleSummaryHref({
      slug: "rupiah-cnbc-indonesia",
      title: "Rupiah melemah",
      source: "CNBC Indonesia",
      url: "https://www.cnbcindonesia.com/news/story",
      publishedAt: "2026-11-26T08:00:00.000Z",
      description: "Ringkasan dari feed sumber.",
    });
    const parsed = new URL(href, "http://localhost");

    expect(parsed.pathname).toBe("/artikel/rupiah-cnbc-indonesia");
    expect(parsed.searchParams.get("title")).toBe("Rupiah melemah");
    expect(parsed.searchParams.get("source")).toBe("CNBC Indonesia");
    expect(parsed.searchParams.get("url")).toBe("https://www.cnbcindonesia.com/news/story");
    expect(parsed.searchParams.get("description")).toBe("Ringkasan dari feed sumber.");
    expect(parsed.searchParams.get("publishedAt")).toBe("2026-11-26T08:00:00.000Z");
  });

  it("keeps articles without an internal summary slug on their publisher URL", () => {
    const url = "https://example.com/story";

    expect(articleSummaryHref({
      slug: undefined,
      title: "A story",
      source: "Publisher",
      url,
      publishedAt: null,
    })).toBe(url);
  });
});
