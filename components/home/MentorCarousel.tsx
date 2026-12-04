"use client";
import { logoFor } from "@/lib/logos";
import { useRef, useState } from "react";
import { MENTORS, TRACKS, personInitials, tracksOf, type Track } from "@/lib/mentors";

// Mentor cards in a sideways carousel, with tabs that filter by field of study.
export function MentorCarousel() {
  const [tab, setTab] = useState<Track | "All">("All");
  const rail = useRef<HTMLDivElement>(null);
  const list = MENTORS.filter((m) => tab === "All" || tracksOf(m.major).includes(tab));
  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 640), behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div>
      <div className="b-tabs" role="tablist" aria-label="Filter mentors by field">
        {(["All", ...TRACKS] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className="b-tab" onClick={() => { setTab(t); rail.current?.scrollTo({ left: 0 }); }}>
            {t}
          </button>
        ))}
      </div>
      <div className="b-rail" ref={rail} tabIndex={0} aria-label={`${list.length} mentors`}>
        {list.map((m) => (
          <article key={m.name} className="b-mentor">
            {logoFor(m.school) && /* eslint-disable-next-line @next/next/no-img-element */ <img className="school" src={logoFor(m.school)!.src} alt={m.school} loading="lazy" />}
            <span className="b-avatar" aria-hidden="true">{personInitials(m.name)}</span>
            <h3>{m.name}</h3>
            <p>{m.display ?? m.school} &rsquo;{String(m.year).slice(2)} &middot; {m.major}</p>
            <span className={`role${m.senior ? " senior" : ""}`}>{m.senior ? "Senior consultant" : "Consultant"}</span>
          </article>
        ))}
      </div>
      <div className="b-arrows">
        <button type="button" onClick={() => step(-1)} aria-label="Previous mentors">&larr;</button>
        <button type="button" onClick={() => step(1)} aria-label="Next mentors">&rarr;</button>
      </div>
    </div>
  );
}
