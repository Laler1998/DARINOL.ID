const DEFAULT_SITE_URL = "https://www.darinol.online";

export function normalizeSiteUrl(value: string | undefined) {
  const url = new URL(value ?? DEFAULT_SITE_URL);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTP or HTTPS.");
  }

  return url.origin;
}

export const siteUrl = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
