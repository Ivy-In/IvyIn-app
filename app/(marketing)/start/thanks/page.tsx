import type { Metadata } from "next";
import Link from "next/link";
import { TitleFrame } from "@/components/reel/TitleFrame";

export const metadata: Metadata = { title: "Student form received", robots: { index: false, follow: false } };

export default function Thanks() {
  return (
    <section className="mk-hero rl-title">
      <TitleFrame label="Students" />
      <div className="mk-wrap">
        <div className="mk-eyebrow">Student form received</div>
        <h1>Thank you!</h1>
        <p className="mk-lede">We received the student form and will be in touch soon.</p>
        <p><Link className="mk-btn mk-btn-primary" href="/">Back to home</Link></p>
      </div>
    </section>
  );
}
