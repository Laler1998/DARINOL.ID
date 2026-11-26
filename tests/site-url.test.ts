import { describe, expect, it } from "vitest";
import { normalizeSiteUrl } from "@/lib/site-url";

describe("normalizeSiteUrl", () => {
  it("normalizes the configured site to its canonical origin", () => {
    expect(normalizeSiteUrl("https://www.darinol.online/preview/")).toBe(
      "https://www.darinol.online",
    );
  });

  it("rejects non-web protocols", () => {
    expect(() => normalizeSiteUrl("ftp://darinol.online")).toThrow(
      "NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.",
    );
  });
});
