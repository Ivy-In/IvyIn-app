"use client";
import Link from "next/link";
import { useId, useMemo, useState, type ReactNode } from "react";

type Faq = { question: string; answer: string };

const TOPICS = ["Getting started", "Pricing and plans", "Meetings and platform"] as const;
type Topic = (typeof TOPICS)[number];

// Sorts each question into a topic by its wording, so new questions added in the admin land in a sensible tab.
function topicOf(q: string): Topic {
  if (/(cost|price|pricing|payment|included|introduction call|intro call|refund)/i.test(q)) return "Pricing and plans";
  if (/(meeting|platform|account|files|messages|events|founders|portal)/i.test(q)) return "Meetings and platform";
  return "Getting started";
}

// Byline-style FAQ: topic list and search on the left, a +/x accordion on the right.
export function FaqExplorer({ faqs, footer }: { faqs: Faq[]; footer?: ReactNode }) {
  const uid = useId();
  const [topic, setTopic] = useState<Topic>("Getting started");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);

  const withTopic = useMemo(() => faqs.map((f) => ({ ...f, topic: topicOf(f.question) })), [faqs]);
  const counts = useMemo(() => Object.fromEntries(TOPICS.map((t) => [t, withTopic.filter((f) => f.topic === t).length])) as Record<Topic, number>, [withTopic]);
  const searching = query.trim().length > 0;
  const q = query.trim().toLowerCase();
  const list = searching
    ? withTopic.filter((f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q))
    : withTopic.filter((f) => f.topic === topic);
  const shown = searching || all ? list : list.slice(0, 5);

  const ask = (
    <div className="b-ask">
      <strong>Still have a question?</strong>
      <Link className="b-btn b-btn-ink b-btn-sm" href="/#contact">Ask us</Link>
    </div>
  );

  if (faqs.length === 0) {
    return (
      <div className="b-faq">
        <div className="b-faq-side">{ask}</div>
        <div className="b-faq-list">
          <p className="b-faq-note">Questions are on their way. Reach out in the Contact section below.</p>
          {footer && <div className="b-faq-more">{footer}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="b-faq">
      <div className="b-faq-side">
        <label className="b-search">
          <span className="b-sr">Search questions</span>
          <input type="search" placeholder="Search questions" value={query} onChange={(e) => { setQuery(e.target.value); setOpen(null); }} />
        </label>
        <div className="b-faq-topics" role="tablist" aria-label="Question topics">
          {TOPICS.filter((t) => counts[t] > 0).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={!searching && topic === t}
              className="b-faq-topic"
              onClick={() => { setTopic(t); setQuery(""); setOpen(null); setAll(false); }}
            >
              <span>{t}</span>
              <small>{counts[t]}</small>
            </button>
          ))}
        </div>
        {ask}
      </div>

      <div className="b-faq-list" role="tabpanel">
        {searching && <p className="b-faq-note">{list.length} {list.length === 1 ? "result" : "results"} for &ldquo;{query.trim()}&rdquo;</p>}
        {list.length === 0 && (
          <p className="b-faq-note">No questions match that. <Link href="/#contact">Ask us directly.</Link></p>
        )}
        {shown.map((f, i) => {
          const id = `${uid}-${i}`;
          const isOpen = open === f.question;
          return (
            <div key={f.question} className="b-qa" data-open={isOpen}>
              <h3>
                <button type="button" id={`${id}-b`} aria-expanded={isOpen} aria-controls={`${id}-p`} onClick={() => setOpen(isOpen ? null : f.question)}>
                  {f.question}
                </button>
              </h3>
              <div id={`${id}-p`} role="region" aria-labelledby={`${id}-b`} className="b-qa-panel" aria-hidden={!isOpen}>
                <div>
                  <p>{f.answer}</p>
                  {searching && <small>{f.topic}</small>}
                </div>
              </div>
            </div>
          );
        })}
        <div className="b-faq-more">
          {!searching && !all && list.length > 5 && (
            <button type="button" className="b-btn b-btn-outline b-btn-sm" onClick={() => setAll(true)}>Show all {list.length} questions</button>
          )}
          {footer}
        </div>
      </div>
    </div>
  );
}
