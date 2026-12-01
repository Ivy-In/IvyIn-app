"use client";

import { useActionState, useState } from "react";
import { submitIntake, type IntakeState } from "./actions";
import { INTAKE_LONG, INTAKE_YEARS, QUALITIES, countWords, type IntakeLongKey } from "@/lib/intake";
import css from "./intake.module.css";

function Long({ name, initial, children }: { name: IntakeLongKey; initial: string; children?: React.ReactNode }) {
  const q = INTAKE_LONG[name];
  const [text, setText] = useState(initial);
  const words = countWords(text);
  const over = words > q.max;
  return (
    <div className={css.field}>
      <label htmlFor={name}>{q.label} <span className="mk-req">({q.max} words max)</span></label>
      {children}
      <textarea
        id={name}
        name={name}
        required
        rows={name === "moments" ? 8 : 6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby={`${name}-count`}
        aria-invalid={over}
      />
      <p id={`${name}-count`} className={over ? "mk-count over" : "mk-count"}>
        {words} / {q.max} words{over ? `: ${words - q.max} over the limit` : ""}
      </p>
    </div>
  );
}

function Section({ n, title, note, children }: { n: string; title: string; note?: string; children: React.ReactNode }) {
  return (
    <fieldset className={css.section}>
      <legend className={css.legend}>
        <span className={css.num}>{n}</span>
        <span className={css.title}>{title}</span>
      </legend>
      {note && <p className={css.note}>{note}</p>}
      {children}
    </fieldset>
  );
}

export function IntakeForm() {
  const [state, action, pending] = useActionState<IntakeState, FormData>(submitIntake, {});
  const v = state.values ?? {};
  return (
    <form action={action} className={`mk-form ${css.form}`}>
      {state.error && <p className="mk-err" role="alert">{state.error}</p>}

      <Section n="01" title="About the student">
        <div className="mk-two">
          <div>
            <label htmlFor="first_name">First Name</label>
            <input id="first_name" name="first_name" required maxLength={80} autoComplete="given-name" defaultValue={v.first_name} />
          </div>
          <div>
            <label htmlFor="last_name">Last Name</label>
            <input id="last_name" name="last_name" required maxLength={80} autoComplete="family-name" defaultValue={v.last_name} />
          </div>
        </div>
        <div className="mk-two">
          <div>
            <label htmlFor="phone">Phone Number <span className="mk-req">(include area code)</span></label>
            <input id="phone" name="phone" type="tel" inputMode="tel" required maxLength={30} autoComplete="tel" placeholder="+1 (555) 123-4567" defaultValue={v.phone} />
          </div>
          <div>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" placeholder="name@example.com" defaultValue={v.email} />
          </div>
        </div>
      </Section>

      <Section n="02" title="School and place">
        <div className="mk-two">
          <div>
            <label htmlFor="high_school">High School Name</label>
            <input id="high_school" name="high_school" required maxLength={150} defaultValue={v.high_school} />
          </div>
          <div>
            <label htmlFor="grad_year">Graduation Year <span className="mk-req">({INTAKE_YEARS[0]} to {INTAKE_YEARS[INTAKE_YEARS.length - 1]})</span></label>
            <select id="grad_year" name="grad_year" required defaultValue={v.grad_year ?? ""}>
              <option value="" disabled>Select a year</option>
              {INTAKE_YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
        <label htmlFor="hometown">Hometown</label>
        <input id="hometown" name="hometown" required maxLength={120} placeholder="Vancouver, Canada or Los Angeles, California" defaultValue={v.hometown} />
      </Section>

      <Section n="03" title="Interests and activities">
        <label htmlFor="interests">Field(s) of Interest</label>
        <p className="mk-hint" id="interests-hint">If you can’t think of any, what are your top 3 hobbies?</p>
        <input id="interests" name="interests" required maxLength={400} aria-describedby="interests-hint" defaultValue={v.interests} />

        <div className="mk-two">
          <div>
            <label htmlFor="gpa">Current high school GPA <span className="mk-req">(if known)</span></label>
            <input id="gpa" name="gpa" maxLength={60} placeholder="3.9 unweighted" defaultValue={v.gpa} />
          </div>
          <div>
            <label htmlFor="test_scores">Test scores, SAT or ACT <span className="mk-req">(if known)</span></label>
            <input id="test_scores" name="test_scores" maxLength={200} placeholder="SAT 1480" defaultValue={v.test_scores} />
          </div>
        </div>

        <label htmlFor="extracurriculars">Current extracurricular involvements</label>
        <textarea id="extracurriculars" name="extracurriculars" required rows={5} maxLength={1500} defaultValue={v.extracurriculars} />
      </Section>

      <Section n="04" title="In your own words">
        <Long name="why_top_25" initial={v.why_top_25 ?? ""} />
        <Long name="moments" initial={v.moments ?? ""}>
          <ul className={css.chips} aria-label="Choose any two of these qualities">
            {QUALITIES.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </Long>
      </Section>

      <div className="mk-hp" aria-hidden="true">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className={css.submit}>
        <button className="mk-btn mk-btn-primary" type="submit" disabled={pending}>{pending ? "Sending…" : "Send the student form"}</button>
        <p className={css.fine}>Everything except GPA and test scores is required.</p>
      </div>
    </form>
  );
}
