import { Orb } from "@/components/reel/Orb";
import { Reveal } from "@/components/home/Reveal";
import { LeadForm } from "@/components/lead/LeadForm";
import { SectionHead } from "./SectionHead";
import css from "./sections.module.css";

// The old contact form sent a name, email and message. It is now the one-question-at-a-time lead form
// (questions in lib/lead.ts, delivery in app/api/lead/route.ts). The props stay so the page that
// renders this section does not need to change.
export function ContactSection(_props: { sent?: string; error?: string }) {
  return (
    <section id="contact" className={`${css.band} ${css.final} ${css.grain}`}>
      <Orb />
      <div className={css.wrap}>
        <div className={css.contactTop}>
          <SectionHead eyebrow="Contact" title="Get Started" />
          <a className={css.offer} href="/#sprint">
            <b>December Sprint</b>
            <span><s style={{ opacity: 0.6, textDecorationThickness: "2px" }}><span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Was </span>$499</s> $399 &middot; Dec 1 to Jan 1</span>
          </a>
        </div>
        <Reveal from="up">
          <LeadForm />
        </Reveal>
      </div>
    </section>
  );
}
