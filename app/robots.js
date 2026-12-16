import { absoluteUrl, SITE_ORIGIN } from "../lib/seo";
export const dynamic = "force-static";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      ...(SITE_ORIGIN ? { allow: "/" } : { disallow: "/" }),
    },
    ...(SITE_ORIGIN ? { sitemap: absoluteUrl("/sitemap.xml") } : {}),
  };
}
