import Link from "next/link";
import css from "./studentband.module.css";

// The first thing under the hero: a big, hard-to-miss door to the student form at /start.
export function StudentBand() {
  return (
    <section className={css.band} aria-labelledby="student-band-title">
      <div className="mk-wrap">
        <div className={css.card} data-lg="dark">
          <div className={css.copy}>
            <p className={css.eyebrow}>For students and families</p>
            <h2 id="student-band-title" className={css.title}>Ready to start? Tell us about the student.</h2>
            <p className={css.lede}>Fill out one form, about ten minutes, and we will reach out.</p>
          </div>
          <Link className={css.btn} href="/start">Fill out the student form</Link>
        </div>
      </div>
    </section>
  );
}
