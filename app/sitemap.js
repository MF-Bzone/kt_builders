import { ROUTES, absoluteUrl, SITE_ORIGIN } from "../lib/seo";
export const dynamic = "force-static";

export default function sitemap() {
  return SITE_ORIGIN
    ? ROUTES.map((route) => ({ url: absoluteUrl(route) }))
    : [];
}
