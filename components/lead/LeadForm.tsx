"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { LEAD_STEPS, LEAD_COPY, MAX_MESSAGE, MAX_NAME, cleanName, cleanPhone } from "@/lib/lead";
import css from "./lead.module.css";

// A short form that asks one question at a time. Tap an answer and it moves on by itself; the last
// step asks for a phone number and sends everything to /api/lead. The questions live in lib/lead.ts.
type Phase = "idle" | "out" | "in";

const OUT_MS = 140;
const IN_MS = 200;
const PICK_MS = 150;

export function LeadForm() {
  const total = LEAD_STEPS.length;
  const [index, setIndex] = useState(0); // equal to `total` on the success screen
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [dir, setDir] = useState<1 | -1>(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const timers = useRef<number[]>([]);
  const locked = useRef(false);

  const done = index >= total;
  const step = done ? null : LEAD_STEPS[index];

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  // When the question changes, move focus to it so keyboard and screen reader users follow along.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // Slide the current step out, swap it, slide the next one in. With reduced motion, the CSS only fades.
  const go = (next: number, direction: 1 | -1) => {
    locked.current = true;
    setDir(direction);
    setError("");
    setPhase("out");
    later(() => {
      moved.current = true;
      setIndex(next);
      setPhase("in");
      later(() => {
        setPhase("idle");
        locked.current = false;
      }, IN_MS);
    }, OUT_MS);
  };

  const pick = (id: string, option: string) => {
    if (locked.current) return;
    setAnswers((a) => ({ ...a, [id]: option }));
    locked.current = true;
    later(() => {
      locked.current = false;
      go(index + 1, 1);
    }, PICK_MS);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const cleanedName = cleanName(name);
    if (!cleanedName) {
      setError(LEAD_COPY.invalidName);
      return;
    }
    const cleaned = cleanPhone(phone);
    if (!cleaned) {
      setError(LEAD_COPY.invalidPhone);
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, name: cleanedName, phone: cleaned, message: message.trim(), pageUrl: window.location.href, timestamp: new Date().toISOString(), website }),
      });
      if (res.ok) {
        go(total, 1);
      } else {
        const data = (await res.json().catch(() => null)) as { message?: string } | null;
        setError(data?.message ?? LEAD_COPY.failed);
      }
    } catch {
      setError(LEAD_COPY.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={css.card} data-lg="dark" style={{ "--dir": dir } as CSSProperties}>
      <div className={css.top}>
        <p className={css.label} aria-hidden={done}>{done ? " " : `Step ${index + 1} of ${total}`}</p>
        <div className={css.dots} role="img" aria-label={done ? "All steps complete" : `Step ${index + 1} of ${total}`}>
          {LEAD_STEPS.map((s, i) => (
            <span key={s.id} className={`${css.dot} ${!done && i <= index ? css.on : ""}`} />
          ))}
        </div>
      </div>

      <div className={css.stage}>
        <div className={css.step} data-phase={phase}>
          {step && step.kind === "choice" && (
            <>
              <h3 className={css.q} id={`lead-q-${step.id}`} ref={heading} tabIndex={-1}>{step.question}</h3>
              <div className={css.options} role="group" aria-labelledby={`lead-q-${step.id}`}>
                {step.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    className={css.pill}
                    aria-pressed={answers[step.id] === o}
                    onClick={() => pick(step.id, o)}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {index > 0 && (
                <button type="button" className={css.back} onClick={() => go(index - 1, -1)}>Back</button>
              )}
            </>
          )}

          {step && step.kind === "phone" && (
            <form onSubmit={submit} noValidate>
              <h3 className={css.q} id={`lead-q-${step.id}`} ref={heading} tabIndex={-1}>{step.question}</h3>
              <label className={css.sr} htmlFor="lead-name">Your name</label>
              <input
                id="lead-name"
                className={css.input}
                type="text"
                autoComplete="name"
                name="name"
                placeholder={step.namePlaceholder}
                value={name}
                maxLength={MAX_NAME}
                aria-invalid={!!error && !cleanName(name)}
                aria-describedby="lead-live"
                onChange={(e) => setName(e.target.value)}
              />
              <label className={css.sr} htmlFor="lead-phone">Phone number</label>
              <input
                id="lead-phone"
                className={css.input}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                name="phone"
                placeholder={step.placeholder}
                value={phone}
                maxLength={30}
                aria-invalid={!!error}
                aria-describedby="lead-live"
                onChange={(e) => setPhone(e.target.value)}
              />
              <label className={css.sr} htmlFor="lead-message">Anything else we should know (optional)</label>
              <textarea
                id="lead-message"
                className={css.note}
                name="message"
                rows={2}
                maxLength={MAX_MESSAGE}
                placeholder={step.messagePlaceholder}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className={css.hp} aria-hidden="true">
                <label htmlFor="lead-website">Leave this empty</label>
                <input id="lead-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
              <button className={css.go} type="submit" disabled={busy}>{busy ? "Sending…" : step.submitLabel}</button>
              {index > 0 && (
                <button type="button" className={css.back} onClick={() => go(index - 1, -1)} disabled={busy}>Back</button>
              )}
            </form>
          )}

          {done && (
            <div className={css.done}>
              <h3 className={css.q} ref={heading} tabIndex={-1}>{LEAD_COPY.done}</h3>
              <span className={css.badge} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* One quiet region that announces errors as they appear. */}
      <p id="lead-live" className={css.live} role="status" aria-live="polite">{error}</p>
    </div>
  );
}
