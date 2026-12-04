"use client";

import { useEffect, useState } from "react";

// A pill that follows the visitor down the home page and answers the first question they have: what
// is the December Sprint? It scrolls to the sprint details, not to the form. It is clickable from the
// moment it appears, and it steps aside while the sprint card or the form is already on screen.
export function StickyCta() {
  const [ready, setReady] = useState(false);
  const [covered, setCovered] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 500);
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target);
          else seen.delete(e.target);
        }
        setCovered(seen.size > 0);
      },
      { threshold: 0.2 },
    );
    for (const id of ["sprint", "contact"]) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => {
      window.clearTimeout(t);
      io.disconnect();
    };
  }, []);

  const visible = ready && !covered;
  return (
    <a
      className="b-btn b-btn-ink b-sticky"
      href="#sprint"
      data-show={visible ? "true" : "false"}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <i aria-hidden="true" />
      What’s the December Sprint?
    </a>
  );
}
