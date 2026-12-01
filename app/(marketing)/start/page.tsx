import type { Metadata } from "next";
import { IntakeForm } from "./IntakeForm";
import { TitleFrame } from "@/components/reel/TitleFrame";

export const metadata: Metadata = {
  title: "Student form",
  description: "Tell IvyIn about the student. A ten minute form so we can learn about their school, interests and goals.",
  alternates: { canonical: "/start" },
};

export default function Start() {
  return (
    <>
      <section className="mk-hero rl-title">
        <TitleFrame label="Students" />
        <div className="mk-wrap">
          <div className="mk-eyebrow">Students and families</div>
          <h1>Tell us about the student</h1>
          <p className="mk-lede">It takes about ten minutes. The more you share, the better we can help.</p>
        </div>
      </section>
      <section className="mk-alt" id="form">
        <div className="mk-wrap mk-narrow">
          <div className="mk-card">
            <IntakeForm />
          </div>
        </div>
      </section>
    </>
  );
}
