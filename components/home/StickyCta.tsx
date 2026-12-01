"use client";

import { useEffect, useState } from "react";
import css from "./dock.module.css";

// The one call to action on the home page: a glass pill pinned to the bottom center with the price on
// the left and a solid button on the right. It is clickable the moment the page loads, and it steps
// aside while the December Sprint card or the contact form is on screen, since they say the same thing.
const PRICE = "$399";

export function StickyCta() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const targets = ["sprint", "contact"].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (targets.length === 0) return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
        setShow(seen.size === 0);
      },
      { threshold: 0.2 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div className={css.dock} data-lg="dark" data-show={show} aria-hidden={!show} inert={!show}>
      <p className={css.price}>
        <b>{PRICE}</b>
        <span>December Sprint, four weeks</span>
      </p>
      <a className={css.btn} href="#sprint" tabIndex={show ? 0 : -1}>What&rsquo;s the December Sprint?</a>
    </div>
  );
}
