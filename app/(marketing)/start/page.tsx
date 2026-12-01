import type { Metadata } from "next";
import { IntakeForm } from "./IntakeForm";
import { TitleFrame } from "@/components/reel/TitleFrame";

export const metadata: Metadata = {
  title: "Tell us about yourself",
  description: "Tell IvyIn about yourself. A ten minute form so we can learn about your school, interests and goals.",
  alternates: { canonical: "/start" },
};

export default function Start() {
  return (
    <>
      <section className="mk-hero rl-title">
        <TitleFrame label="Students" />
        <div className="mk-wrap">
          <h1>Tell us about yourself</h1>
          <p className="mk-lede">It takes about ten minutes. The more you share, the better we can help you.</p>
        </div>
      </section>
      <section className="mk-alt" id="form">
        <div className="mk-wrap mk-narrow">
          <div className="mk-card" data-lg="dark">
            <IntakeForm />
          </div>
        </div>
      </section>
    </>
  );
}
