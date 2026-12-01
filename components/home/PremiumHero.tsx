import { STATS } from "@/lib/mentors";
import css from "./premiumhero.module.css";

// The home hero. The brand name is set as one huge word edge to edge, a chrome leaf (the IvyIn mark)
// sits dead center and overlaps it, a single key light comes from the top left and the leaf casts a
// grounded shadow. Small real facts are pinned to the four corners and the rest is left empty. The
// only motion on the page is here: the leaf floats and a highlight sweeps across it, and both stop
// for visitors who prefer reduced motion. The one call to action is the glass dock (StickyCta).

// Leaf geometry, shared by the two halves, the midrib and the highlight mask.
const LEFT = "M70 430 C 28 282 128 108 340 44 Q 152 188 70 430 Z";
const RIGHT = "M70 430 Q 152 188 340 44 C 336 300 196 444 70 430 Z";

export function PremiumHero() {
  return (
    <section id="home" className={css.hero} aria-labelledby="hero-title">
      <p className={`${css.corner} ${css.tl}`}>Private college consulting</p>
      <p className={`${css.corner} ${css.tc}`}>Advisors who just went through it</p>
      <p className={`${css.corner} ${css.tr}`}>Mentors from {STATS.universities} universities</p>
      <p className={`${css.corner} ${css.bl}`}>A weekly one-on-one hour with the same mentor</p>
      <p className={`${css.corner} ${css.br}`}>Essays, applications, testing, activities and deadlines</p>

      <div className={css.stage}>
        <h1 id="hero-title" className={css.title}>IvyIn</h1>

        <div className={css.cutout} aria-hidden="true">
          <div className={css.float}>
            <svg viewBox="0 0 400 500" className={css.leaf} role="presentation" focusable="false">
              <defs>
                {/* Chrome: bright at the top left where the light lands, dark in the fold, a cool bounce at the edge. */}
                <linearGradient id="chrome-a" x1="0.05" y1="0.05" x2="0.85" y2="0.95">
                  <stop offset="0" stopColor="#ffffff" />
                  <stop offset="0.22" stopColor="#c7cdd5" />
                  <stop offset="0.46" stopColor="#59616c" />
                  <stop offset="0.6" stopColor="#aeb6c0" />
                  <stop offset="0.82" stopColor="#4a515b" />
                  <stop offset="1" stopColor="#d9dee4" />
                </linearGradient>
                <linearGradient id="chrome-b" x1="0.9" y1="0.1" x2="0.1" y2="0.95">
                  <stop offset="0" stopColor="#e9edf1" />
                  <stop offset="0.3" stopColor="#8b939d" />
                  <stop offset="0.55" stopColor="#2b3037" />
                  <stop offset="0.8" stopColor="#6e7681" />
                  <stop offset="1" stopColor="#1a1d22" />
                </linearGradient>
                <linearGradient id="chrome-rib" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#7d8590" />
                  <stop offset="0.5" stopColor="#ffffff" />
                  <stop offset="1" stopColor="#aab2bc" />
                </linearGradient>
                <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <clipPath id="leaf-clip">
                  <path d={LEFT} />
                  <path d={RIGHT} />
                </clipPath>
              </defs>
              <path d="M70 430 C 62 452 48 468 30 480" fill="none" stroke="url(#chrome-rib)" strokeWidth="9" strokeLinecap="round" />
              <path d={LEFT} fill="url(#chrome-a)" />
              <path d={RIGHT} fill="url(#chrome-b)" />
              <path d="M70 430 Q 152 188 340 44" fill="none" stroke="url(#chrome-rib)" strokeWidth="5" strokeLinecap="round" />
              {/* Two small side veins keep the shape reading as a leaf. */}
              <path d="M118 318 Q 150 286 198 272 M156 236 Q 196 214 244 206" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="2.5" strokeLinecap="round" />
              <g clipPath="url(#leaf-clip)">
                <rect className={css.sweep} x="-60" y="0" width="90" height="520" fill="url(#sweep)" />
              </g>
            </svg>
          </div>
          <span className={css.shadow} />
        </div>
      </div>
    </section>
  );
}
