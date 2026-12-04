"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

// The menu button for phones and tablets. Opens a small panel with the same links as the top bar;
// closes on a link tap, Escape, or a tap outside.
export function MobileMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div className="b-menu" ref={box} data-open={open}>
      <button ref={btn} type="button" aria-expanded={open} aria-controls="b-menu-panel" onClick={() => setOpen((v) => !v)}>
        <i aria-hidden="true" />
        Menu
      </button>
      <div
        id="b-menu-panel"
        className="b-menu-panel"
        hidden={!open}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        {children}
      </div>
    </div>
  );
}
