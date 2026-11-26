import { describe, expect, it } from "vitest";
import { beritaIndoSourceNames, normalizeBeritaIndoPayload } from "@/lib/berita-indo";

describe("Berita Indo API normalization", () => {
  it("normalizes article metadata and publisher image variants", () => {
    const articles = normalizeBeritaIndoPayload({
      code: 200,
      data: [{
        title: "  Berita terbaru ",
        link: "https://example.com/news",
        contentSnippet: "Ringkasan <b>berita</b>",
        isoDate: "2026-11-04T10:00:00.000Z",
        image: { small: "https://example.com/small.jpg", large: "https://example.com/large.jpg" },
      }],
    }, "CNN Indonesia");

    expect(articles).toEqual([{
      source: { name: "CNN Indonesia" },
      title: "Berita terbaru",
      description: "Ringkasan berita",
      url: "https://example.com/news",
      image: "https://example.com/large.jpg",
      publishedAt: "2026-11-04T10:00:00.000Z",
    }]);
  });

  it("rejects malformed, non-HTTP, and unsuccessful API records", () => {
    expect(normalizeBeritaIndoPayload({
      code: 500,
      data: [{ title: "Tidak valid", link: "https://example.com" }],
    }, "CNN Indonesia")).toEqual([]);
    expect(normalizeBeritaIndoPayload({
      code: 200,
      data: [
        { title: "URL berbahaya", link: "javascript:alert(1)" },
        { title: "Tanpa URL" },
        null,
      ],
    }, "CNN Indonesia")).toEqual([]);
  });

  it("registers external publisher names for article detail lookup", () => {
    expect(beritaIndoSourceNames).toContain("BBC Indonesia");
    expect(beritaIndoSourceNames).toContain("VOA Indonesia");
  });
});
