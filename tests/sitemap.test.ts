import { describe, expect, it, vi } from "vitest";

describe("sitemap", () => {
  it("includes stable canonical pages and excludes ephemeral RSS summaries", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.darinol.online/");
    vi.resetModules();

    try {
      const { default: sitemap } = await import("@/app/sitemap");
      const entries = sitemap();

      expect(entries.map((entry) => entry.url)).toEqual([
        "https://www.darinol.online",
        "https://www.darinol.online/pasang-iklan",
        "https://www.darinol.online/tentang",
      ]);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
