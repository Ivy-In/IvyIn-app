"use client";

import { useEffect } from "react";

// Turns every box on the site into reactive liquid glass (the look is in app/glass.css).
//
// It finds the boxes, tags them data-lg, and keeps a highlight under the pointer or finger. A box is
// found by class (cards, panels, FAQ rows, forms) or because it already blurs what is behind it.
// Boxes are tagged "light" when their text is dark (a pale panel) and "dark" otherwise. Add data-lg to
// any element yourself to include it; add data-lg-skip to a box (or its parent) to leave it alone.
const BOXES = [
  ".card", ".mk-card", ".mk-locked", "header.top .wrap", ".mk-faq details",
  '[class*="__card"]', '[class*="__formCard"]', '[class*="__modal"]', '[class*="__item"]',
  '[class*="__tile"]', '[class*="__panel"]', '[class*="__box"]', '[class*="__quote"]', '[class*="__stat"]',
].join(",");

// Containers that can be a glass box because they blur what is behind them. Controls are left alone.
const CANDIDATES = "div, section, article, li, aside, details, figure, form";

function isDarkText(color: string): boolean {
  const m = color.match(/[\d.]+/g);
  if (!m || m.length < 3) return false;
  const [r, g, b] = m.slice(0, 3).map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 115;
}

function tag(el: HTMLElement) {
  if (el.hasAttribute("data-lg-skip") || el.closest("[data-lg-skip]")) return;
  const cs = getComputedStyle(el);
  if (!el.hasAttribute("data-lg")) el.setAttribute("data-lg", isDarkText(cs.color) ? "light" : "dark");
  if (cs.position === "static") el.setAttribute("data-lg-static", "");
}

function scan(root: ParentNode) {
  const rootEl = root instanceof HTMLElement ? root : null;
  if (rootEl?.matches(BOXES)) tag(rootEl);
  root.querySelectorAll<HTMLElement>(BOXES).forEach(tag);

  // Anything else that already blurs its background is a frosted box: give it the glass too.
  const maybe = root.querySelectorAll<HTMLElement>(CANDIDATES);
  for (const el of maybe) {
    if (el.hasAttribute("data-lg")) continue;
    const cs = getComputedStyle(el);
    const blur = cs.backdropFilter || (cs as unknown as Record<string, string>).webkitBackdropFilter;
    if (!blur || blur === "none") continue;
    if (el.matches(".mk-nav, .mk-nav *, .mk-banner, .fx-sticky")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 140 || r.height < 44) continue;
    tag(el);
  }
}

export function LiquidGlass() {
  useEffect(() => {
    let raf = 0;
    const pending = new Set<Node>();

    const flush = () => {
      raf = 0;
      pending.forEach((n) => {
        if (n.isConnected && n instanceof Element) scan(n);
      });
      pending.clear();
    };
    const queue = (n: Node) => {
      pending.add(n);
      if (!raf) raf = requestAnimationFrame(flush);
    };

    scan(document.body);

    const mo = new MutationObserver((records) => {
      for (const rec of records) rec.addedNodes.forEach((n) => n.nodeType === 1 && queue(n));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // The highlight follows the pointer (or a finger) across whichever box is under it.
    const aim = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-lg]");
      if (!t) return null;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--lg-x", `${(e.clientX - r.left).toFixed(0)}px`);
      t.style.setProperty("--lg-y", `${(e.clientY - r.top).toFixed(0)}px`);
      return t;
    };
    let pressed: HTMLElement | null = null;
    const down = (e: PointerEvent) => {
      pressed = aim(e);
      pressed?.setAttribute("data-lg-press", "");
    };
    const up = () => {
      pressed?.removeAttribute("data-lg-press");
      pressed = null;
    };
    document.addEventListener("pointermove", aim, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointercancel", up, { passive: true });

    return () => {
      mo.disconnect();
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", aim);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div className="lg-ambient" aria-hidden="true">
      <i /><i /><i />
    </div>
  );
}
