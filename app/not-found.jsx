import Action from "../components/Action";

export const metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main" className="wrap section-pad">
      <h1>Page not found.</h1>
      <p>The page you requested is unavailable. Explore the construction trades or return to the homepage.</p>
      <div className="about-links">
        <Action href="/">Return home</Action>
        <Action href="/trades/">Explore trades</Action>
      </div>
    </main>
  );
}
