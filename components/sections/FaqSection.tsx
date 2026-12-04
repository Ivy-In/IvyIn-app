import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { getFaqs } from "@/lib/content";
import { FaqExplorer } from "./FaqExplorer";

export async function FaqSection() {
  const faqs = await getFaqs();
  return (
    <section id="resources" className="b-wrap b-section" aria-labelledby="faq-h">
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }}
        />
      )}
      <p className="b-eyebrow">Resources and FAQ</p>
      <h2 className="b-title" id="faq-h">Questions</h2>
      <FaqExplorer faqs={faqs} footer={<Link className="b-btn b-btn-outline b-btn-sm" href="/guides">Read our admissions guides</Link>} />
    </section>
  );
}
