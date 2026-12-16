import InquiryForm from "../../components/InquiryExperience";
import "../inquiry.css";
import { pageMetadata } from "../../lib/seo";
export const metadata = pageMetadata("/inquiry/", "Start a Project Inquiry", "Tell KT Quality Builders about your construction, repair or restoration project, including the work needed, location and preferred timing.");
export default function Inquiry() {
  return (
    <main id="main" className="inquiry-page">
      <section className="inquiry-intro wrap">
        <h1>Project inquiry.</h1>
        <p className="lead-copy">
          Describe the work you need, its location and your preferred timing. We’ll get back to you with a quote for more details.
        </p>
      </section>
      <InquiryForm />
    </main>
  );
}
