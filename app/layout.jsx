import "./globals.css";
import "./motion.css";
import { Header, Footer } from "../components/Chrome";
import { SITE_ORIGIN, homeMetadata, structuredData } from "../lib/seo";
export const metadata = {
  ...homeMetadata,
  metadataBase: SITE_ORIGIN ? new URL(SITE_ORIGIN) : undefined,
  title: {
    default: "Construction, Repair & Restoration | KT Quality Builders",
    template: "%s | KT Quality Builders",
  },
  icons: {
    icon: "/assets/kt-logo-symbol.png",
    apple: "/assets/kt-logo-symbol.png",
  },
};
export default function RootLayout({ children }) {
  const schema = structuredData();
  return (
    <html lang="en">
      <body>
        {schema && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
