import { CONTACT, NAV } from "./content";

const confirmedOrigin = "https://ktqualitybuilders.com";
const candidate =
  process.env.SEO_PREVIEW === "1" || process.env.NODE_ENV !== "production"
    ? undefined
    : process.env.SITE_URL?.trim() || confirmedOrigin;

function productionUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      /^(localhost|127\.|0\.0\.0\.0|.*\.local)$/i.test(url.hostname)
    )
      throw new Error("not a production HTTPS origin");
    return url.origin;
  } catch {
    throw new Error(
      "SITE_URL must be the confirmed HTTPS production origin (for example, https://your-domain.example), without a path or port.",
    );
  }
}

export const SITE_ORIGIN = productionUrl(candidate);
export const ROUTES = NAV.map(([, path]) => path);
export const absoluteUrl = (path = "/") =>
  SITE_ORIGIN ? `${SITE_ORIGIN}${path}` : undefined;

const image = "/assets/social-share.webp";

export function pageMetadata(path, title, description) {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: url ? { canonical: url } : undefined,
    robots: SITE_ORIGIN
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: SITE_ORIGIN
      ? {
          type: "website",
          siteName: "KT Quality Builders",
          title: `${title} | KT Quality Builders`,
          description,
          url,
          images: [
            {
              url: absoluteUrl(image),
              width: 1200,
              height: 630,
              alt: "KT Quality Builders construction photography and logo",
            },
          ],
        }
      : undefined,
    twitter: SITE_ORIGIN
      ? {
          card: "summary_large_image",
          title: `${title} | KT Quality Builders`,
          description,
          images: [absoluteUrl(image)],
        }
      : undefined,
  };
}

export const homeMetadata = pageMetadata(
  "/",
  "Construction, Repair & Restoration",
  "KT Quality Builders works across nine construction trades, from concrete and structural steel to roofing, interiors and repair. Explore the trades or discuss your project.",
);

export function structuredData() {
  if (!SITE_ORIGIN) return null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_ORIGIN}/#organization`,
        name: "KT Quality Builders",
        url: absoluteUrl("/"),
        logo: absoluteUrl("/assets/kt-logo-symbol.png"),
        telephone: CONTACT.tel.slice(4),
        email: CONTACT.email,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_ORIGIN}/#website`,
        url: absoluteUrl("/"),
        name: "KT Quality Builders",
        publisher: { "@id": `${SITE_ORIGIN}/#organization` },
      },
    ],
  };
}
