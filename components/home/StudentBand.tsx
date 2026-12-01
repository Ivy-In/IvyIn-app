import Link from "next/link";
import css from "./studentband.module.css";

// The first thing under the hero: a big, hard-to-miss door to the student form at /start.
export function StudentBand() {
  return (
    <section className={css.band} aria-labelledby="student-band-title">
      <div className="mk-wrap">
        <div className={css.card}>
          <div className={css.copy}>
            <h2 id="student-band-title" className={css.title}>Tell us about yourself.</h2>
            <p className={css.lede}>One form, about ten minutes. We read every one and reach out.</p>
          </div>
          <Link className={css.btn} href="/start">Fill out the form</Link>
        </div>
      </div>
    </section>
  );
}
