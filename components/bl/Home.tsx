import Link from "next/link";
import { getPage, getTestimonials, type PageContent } from "@/lib/content";
import { anchorHref } from "@/lib/anchors";
import { LogoWall } from "@/components/home/LogoWall";
import { MentorCarousel } from "@/components/home/MentorCarousel";
import { LeadForm } from "@/components/lead/LeadForm";
import { PricingToggle } from "@/components/sections/PricingToggle";
import { Reveal } from "./Reveal";

// The home page, laid out like the Byline site: hero with a product preview, a dark statement band,
// numbered steps, a dark pricing block, cards, a +/x FAQ and one big rounded sign-up card.
// Headlines and card text still come from the admin Content page wherever they did before.

function Cta({ c, cls }: { c?: { label: string; href: string }; cls: string }) {
  if (!c) return null;
  return <Link className={cls} href={anchorHref(c.href)}>{c.label}</Link>;
}

/* ---- Hero ---------------------------------------------------------------- */

const TOPICS = ["Essays", "Applications", "Testing", "Activities", "Deadlines"];

export function HomeHero({ c }: { c: PageContent }) {
  return (
    <section id="home" className="b-wrap b-hero">
      <div className="b-hero-copy">
        <Link className="b-pill" href="/apply"><b>Hiring</b> Opportunities open now for consultants</Link>
        <h1>{c.headline}</h1>
        {c.lede && <p className="b-hero-lede">{c.lede}</p>}
        <ul className="b-topics" aria-label="What we help with, all in one private place">
          {TOPICS.map((t) => <li key={t}>{t}</li>)}
        </ul>
        <div className="b-cta-row">
          {c.primary ? <Cta c={c.primary} cls="b-btn b-btn-blue" /> : <Link className="b-btn b-btn-blue" href="/#contact">Get started</Link>}
          {c.secondary ? <Cta c={c.secondary} cls="b-btn b-btn-outline" /> : <Link className="b-btn b-btn-outline" href="/#how-it-works">See how it works</Link>}
        </div>
      </div>

      <div className="b-hero-visual" aria-hidden="true">
        <div className="b-call">
          <div className="b-call-head">
            <div className="b-who">
              <div className="b-avatar">MR</div>
              <div><strong>Essay review with Maya R.</strong><small>Sample student &middot; Common App</small></div>
            </div>
            <div className="b-live"><i />Round 4 of 10</div>
          </div>
          <div className="b-track">
            {Array.from({ length: 10 }, (_, i) => <span key={i} className={i < 3 ? "done" : i === 3 ? "now" : ""} />)}
          </div>
          <div className="b-track-key"><span>Dec 1</span><span>Edits back every 3 days</span><span>Jan 1</span></div>
          <div className="b-chips"><span>Weekly advisor call</span><span>4 essays in progress</span><span>Next round Thursday</span></div>
        </div>

        <div className="b-note">
          <div className="b-who">
            <div className="b-avatar sm">JK</div>
            <div><strong>Advisor note</strong><em> &middot; Personal statement</em></div>
          </div>
          <h4>Start with the sensor, not the trophy.</h4>
          <p>Your best line is in paragraph three: <mark>&ldquo;I fixed it with a hair tie at 2 a.m.&rdquo;</mark> Open there and cut the award list.</p>
          <div className="b-note-actions">
            <span className="on">Revise</span><span>Reply</span><span className="meta">Next round in 3 days</span>
          </div>
        </div>
        <p className="b-caption">Illustrative preview with a sample student</p>
      </div>
    </section>
  );
}

/* ---- Dark statement band -------------------------------------------------- */

export function Band() {
  return (
    <section className="b-band">
      <Reveal className="b-wrap b-band-inner">
        <h2>Most counselors applied decades ago. <span>Ours just did.</span></h2>
        <p>Every IvyIn advisor is a current student at a top university. The advice comes from people who went through admissions recently and know what readers respond to now.</p>
      </Reveal>
    </section>
  );
}

/* ---- Student form card ----------------------------------------------------- */

export function StudentCard() {
  return (
    <section className="b-wrap b-student" aria-labelledby="student-h">
      <Reveal>
        <div className="b-student-card">
          <div>
            <p className="b-eyebrow">For students and families</p>
            <h2 id="student-h">Ready to start? Tell us about the student.</h2>
            <p>Fill out one form, about ten minutes, and we will reach out.</p>
          </div>
          <Link className="b-btn b-btn-ink" href="/start">Fill out the student form</Link>
        </div>
      </Reveal>
    </section>
  );
}

export function Logos() {
  return (
    <section className="b-logos" aria-label="Where our mentors study">
      <p className="b-logos-label">Our mentors study at</p>
      <LogoWall />
    </section>
  );
}

/* ---- How it works: numbered steps ----------------------------------------- */

export async function Steps() {
  const c = await getPage("how-it-works");
  return (
    <section id="how-it-works" className="b-wrap b-section" aria-labelledby="how-h">
      <p className="b-eyebrow">{c.eyebrow ?? "How it works"}</p>
      <h2 className="b-title" id="how-h">{c.headline}</h2>
      {c.lede && <p className="b-lead">{c.lede}</p>}
      {c.sections.length > 0 && (
        <div className="b-steps">
          {c.sections.map((s, i) => (
            <Reveal key={i} delay={(i % 3) * 90}>
              <div className="b-step">
                <div className="num">{String(i + 1).padStart(2, "0")}</div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      )}
      {(c.primary || c.secondary) && (
        <div className="b-section-cta">
          <Cta c={c.primary} cls="b-btn b-btn-blue" />
          <Cta c={c.secondary} cls="b-btn b-btn-outline" />
        </div>
      )}
    </section>
  );
}

/* ---- Services: dark pricing block with the December Sprint featured ------- */

// The December Sprint terms are written here, so change them in this file.
const SPRINT = {
  price: "$399",
  was: "$499",
  when: "Dec 1 to Jan 1 · 4 weeks",
  points: [
    { head: "Edits every 3 days", body: "Essay and supplemental feedback, again and again." },
    { head: "A call every week", body: "Guaranteed. Pick a founder or a consultant, subject to their availability." },
    { head: "50% back if you get in", body: "Admitted ED or REA? We refund half of what you paid." },
  ],
};

type Card = { title: string; body: string };
const money = (s: string) => s.match(/\$[\d,]+(?:\.\d+)?/)?.[0];
const amount = (p: string) => Number(p.replace(/[^\d.]/g, ""));

// Finds the six-month and annual payment cards and turns them into one plan with a switch.
function withPricing(cards: Card[]) {
  const six = cards.findIndex((c) => /(six|6)[\s-]*month/i.test(c.title) && money(c.body));
  const yr = cards.findIndex((c) => /(annual|year|12[\s-]*month)/i.test(c.title) && money(c.body));
  type Plan = { label: string; price: string; per: string };
  type Item = Card | { pricing: { title: string; plans: [Plan, Plan]; saving?: string } };
  if (six < 0 || yr < 0 || six === yr) return cards as Item[];
  const p6 = money(cards[six].body)!;
  const p12 = money(cards[yr].body)!;
  const diff = amount(p6) * 2 - amount(p12);
  const pricing = {
    title: "Full support",
    plans: [
      { label: "6 months", price: p6, per: "for six months" },
      { label: "12 months", price: p12, per: "for a full year" },
    ] as [Plan, Plan],
    saving: diff > 0 ? `Saves $${diff.toLocaleString("en-US")} compared with two six-month plans` : undefined,
  };
  const items: Item[] = [];
  cards.forEach((c, idx) => {
    if (idx === six) items.push({ pricing });
    else if (idx !== yr) items.push(c);
  });
  return items;
}

export async function Services() {
  const c = await getPage("services");
  const items = withPricing(c.sections);
  return (
    <section id="services" className="b-dark" aria-labelledby="services-h">
      <div className="b-wrap b-dark-inner">
        <p className="b-eyebrow">Services</p>
        <h2 className="b-title" id="services-h">All-in-one packages</h2>
        {c.lede && <p className="b-lead">{c.lede}</p>}
        <div className="b-plans">
          <Reveal>
            <div className="b-plan featured" id="sprint">
              <div className="b-plan-name">December Sprint <span className="b-badge orange">Special deal</span></div>
              <div className="b-plan-for">{SPRINT.when}</div>
              <div className="b-price">
                <s><span className="b-sr">Was </span>{SPRINT.was}</s>
                {SPRINT.price}
                <small>for all 4 weeks</small>
              </div>
              <hr />
              <ul>
                {SPRINT.points.map((p) => (
                  <li key={p.head}><strong>{p.head}</strong><span>{p.body}</span></li>
                ))}
              </ul>
              <Link className="b-btn b-btn-ink" href="/#contact">Claim the sprint</Link>
            </div>
          </Reveal>
          {items.map((it, i) => (
            <Reveal key={i} delay={((i + 1) % 3) * 90}>
              {"pricing" in it ? (
                <PricingToggle {...it.pricing} />
              ) : (
                <div className="b-plan">
                  <div className="b-plan-name">{it.title}</div>
                  <hr />
                  <p className="b-plan-body">{it.body}</p>
                  <Link className="b-btn b-btn-light" href="/#contact">Get started</Link>
                </div>
              )}
            </Reveal>
          ))}
        </div>
        {(c.primary || c.secondary) && (
          <div className="b-section-cta">
            <Cta c={c.primary} cls="b-btn b-btn-blue" />
            <Cta c={c.secondary} cls="b-btn b-btn-light" />
          </div>
        )}
      </div>
    </section>
  );
}

/* ---- About: mentors -------------------------------------------------------- */

export async function About() {
  const c = await getPage("about");
  return (
    <section id="about" className="b-wrap b-section" aria-labelledby="about-h">
      <p className="b-eyebrow">{c.eyebrow ?? "Mentors"}</p>
      <h2 className="b-title" id="about-h">{c.headline}</h2>
      {c.lede && <p className="b-lead">{c.lede}</p>}
      {c.sections.length > 0 && (
        <div className="b-tiles" style={{ marginBottom: 48 }}>
          {c.sections.map((s, i) => (
            <Reveal key={i} delay={(i % 3) * 90}>
              <div className={`b-tile${i === 0 ? " tint" : ""}`}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      )}
      <Reveal>
        <MentorCarousel />
      </Reveal>
      {(c.primary || c.secondary) && (
        <div className="b-section-cta">
          <Cta c={c.primary} cls="b-btn b-btn-blue" />
          <Cta c={c.secondary} cls="b-btn b-btn-outline" />
        </div>
      )}
    </section>
  );
}

/* ---- Stories (only when some are published) ------------------------------- */

export async function Stories() {
  const items = await getTestimonials();
  if (items.length === 0) return null;
  return (
    <section className="b-wrap b-section" aria-labelledby="stories-h">
      <p className="b-eyebrow">Stories</p>
      <h2 className="b-title" id="stories-h">In their words</h2>
      <div className="b-rail" tabIndex={0} aria-label="Stories">
        {items.map((t, i) => (
          <figure key={i} className="b-quote">
            <blockquote>&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption>
              <cite>{t.name}</cite>
              {t.detail}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---- Contact: the big rounded card ------------------------------------------ */

export function Contact() {
  return (
    <section id="contact" className="b-wrap b-contact" aria-labelledby="contact-h">
      <div className="b-contact-card">
        <h2 id="contact-h">Get started.</h2>
        <p>Answer three quick questions and we will text you back.</p>
        <a className="b-offer" href="/#sprint">
          <span className="b-badge orange">December Sprint</span>
          <span><s><span className="b-sr">Was </span>{SPRINT.was}</s> {SPRINT.price} &middot; Dec 1 to Jan 1</span>
        </a>
        <LeadForm />
      </div>
    </section>
  );
}
