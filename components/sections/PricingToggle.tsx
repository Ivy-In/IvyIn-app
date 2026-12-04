"use client";
import Link from "next/link";
import { useState } from "react";

type Plan = { label: string; price: string; per: string };

// A plan card with a switch between the six-month and the yearlong plan. Prices come from the Services
// content, so editing them in the admin Content page changes this card too.
export function PricingToggle({ title, plans, saving }: { title: string; plans: [Plan, Plan]; saving?: string }) {
  const [i, setI] = useState(0);
  const plan = plans[i];
  return (
    <div className="b-plan">
      <div className="b-plan-name">{title}</div>
      <div className="b-plan-for">Choose six months or a full year</div>
      <div className="b-switch" role="radiogroup" aria-label="Choose a plan length">
        <span className="b-switch-thumb" style={{ transform: `translateX(${i * 100}%)` }} aria-hidden="true" />
        {plans.map((p, k) => (
          <button key={p.label} type="button" role="radio" aria-checked={i === k} onClick={() => setI(k)}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="b-price" aria-live="polite">
        {plan.price}
        <small>{plan.per}</small>
      </div>
      <p className="b-save">{i === 1 && saving ? saving : " "}</p>
      <hr />
      <div style={{ flex: 1 }} />
      <Link className="b-btn b-btn-light" href="/#contact">Get started</Link>
    </div>
  );
}
