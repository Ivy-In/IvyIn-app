"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

// Byline's scroll reveal: a short fade up as the block comes into view. Content is visible on the
// server render and without JavaScript; only blocks that start below the fold are hidden, and only
// when the visitor has not asked for reduced motion.
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    el.removeAttribute("data-show");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`b-reveal ${className}`} data-show="now" style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}
