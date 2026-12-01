"use client";

import { useEffect } from "react";

// Glass is used on purpose, not everywhere: the dock, the lead form, the student form and the December
// Sprint card carry data-lg="dark" (porcelain text) or data-lg="light" (carbon text on a pale panel).
// This keeps a highlight under the pointer or a finger on those boxes. The look is in app/glass.css.
export function LiquidGlass() {
  useEffect(() => {
    const mark = (root: ParentNode) => {
      root.querySelectorAll<HTMLElement>("[data-lg]").forEach((el) => {
        if (getComputedStyle(el).position === "static") el.setAttribute("data-lg-static", "");
      });
    };
    mark(document.body);
    const mo = new MutationObserver((records) => {
      for (const rec of records) rec.addedNodes.forEach((n) => n.nodeType === 1 && mark(n as Element));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    const aim = (e: PointerEvent) => {
      const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-lg]");
      if (!t) return null;
      const r = t.getBoundingClientRect();
      t.style.setProperty("--lg-x", `${(e.clientX - r.left).toFixed(0)}px`);
      t.style.setProperty("--lg-y", `${(e.clientY - r.top).toFixed(0)}px`);
      return t;
    };
    let pressed: HTMLElement | null = null;
    const down = (e: PointerEvent) => { pressed = aim(e); pressed?.setAttribute("data-lg-press", ""); };
    const up = () => { pressed?.removeAttribute("data-lg-press"); pressed = null; };
    document.addEventListener("pointermove", aim, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointercancel", up, { passive: true });
    return () => {
      mo.disconnect();
      document.removeEventListener("pointermove", aim);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
    };
  }, []);
  return null;
}
