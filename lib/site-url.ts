export function siteRedirectUrl(path: string): string {
  const base = (process.env.CHILLI_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
