import Link from "next/link";
import { NavLinks } from "@/components/NavLinks";
import { anchorHref } from "@/lib/anchors";
import { loadSignature, telHref } from "@/lib/mail";
import { MobileMenu } from "@/components/bl/MobileMenu";
import { titleCase } from "@/lib/titlecase";
import type { ReactNode } from "react";
import type { PageContent } from "@/lib/content";
import { getContext } from "@/lib/auth";

const NAV = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "Mentors" },
  { href: "/#events", label: "Events" },
  { href: "/#resources", label: "FAQ" },
  { href: "/#contact", label: "Contact" },
];

export async function Header() {
  // Signed-in visitors see a way back into the portal, and a log out button, instead of log in / sign up.
  const ctx = await getContext();
  const auth = (menu: boolean) =>
    ctx ? (
      <>
        <form action="/logout" method="post">
          <button className="b-linkbtn" type="submit">Log out</button>
        </form>
        <Link className={`b-btn b-btn-ink b-btn-sm${menu ? " b-btn-block" : ""}`} href="/portal">My portal</Link>
      </>
    ) : (
      <>
        <Link href="/login">Log in</Link>
        <Link className={`b-btn b-btn-ink b-btn-sm${menu ? " b-btn-block" : ""}`} href="/signup">Sign up</Link>
      </>
    );
  return (
    <header className="b-nav">
      <div className="b-wrap b-nav-inner">
        <Link href="/" className="b-logo" aria-label="IvyIn home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-header-dark.png" alt="IvyIn" width={768} height={304} />
        </Link>
        <nav className="b-links" aria-label="Main">
          <NavLinks items={NAV} />
        </nav>
        <div className="b-auth">{auth(false)}</div>
        <MobileMenu>
          <nav aria-label="Main">
            {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          </nav>
          <hr />
          {auth(true)}
        </MobileMenu>
      </div>
    </header>
  );
}

const ICONS = {
  instagram: <path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.2-2.2a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z" />,
  linkedin: <path d="M4 9h4v11H4V9Zm2-5a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 6 4Zm5 5h3.8v1.6c.6-1.1 2-1.9 3.7-1.9 3.4 0 4 2.2 4 5.2V20h-4v-5.2c0-1.3-.1-2.8-1.9-2.8s-2.1 1.3-2.1 2.7V20h-4V9Z" />,
  phone: <path d="M6.6 2.6c.5-.5 1.3-.5 1.8 0l2.4 2.4c.5.5.5 1.3 0 1.8L9.4 8.2a1 1 0 0 0-.2 1.1 13.5 13.5 0 0 0 5.5 5.5 1 1 0 0 0 1.1-.2l1.4-1.4c.5-.5 1.3-.5 1.8 0l2.4 2.4c.5.5.5 1.3 0 1.8l-1.6 1.6c-.9.9-2.2 1.2-3.4.8A19 19 0 0 1 4.2 7.6c-.4-1.2-.1-2.5.8-3.4Z" />,
};

// Footer: brand, social links and phone (edited in the admin Content page), and two link columns.
export async function Footer() {
  const sig = await loadSignature();
  return (
    <footer className="b-wrap b-foot">
      <div className="b-foot-grid">
        <div className="b-foot-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-header-dark.png" alt="IvyIn" width={768} height={304} />
          <p>{sig.tagline}</p>
          <div className="b-socials">
            <a href={sig.instagram} target="_blank" rel="noopener noreferrer" aria-label="IvyIn on Instagram">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{ICONS.instagram}</svg>
            </a>
            <a href={sig.linkedin} target="_blank" rel="noopener noreferrer" aria-label="IvyIn on LinkedIn">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{ICONS.linkedin}</svg>
            </a>
            <a className="phone" href={telHref(sig.phone)} aria-label={`Call IvyIn at ${sig.phone}`}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">{ICONS.phone}</svg>
              {sig.phone}
            </a>
          </div>
        </div>
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <div>
            {NAV.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          </div>
        </nav>
        <nav aria-label="Get involved">
          <h2>Get involved</h2>
          <div>
            <Link href="/start">Student form</Link>
            <Link href="/apply">Become a consultant</Link>
            <Link href="/guides">Admissions guides</Link>
            <Link href="/signup">Sign up</Link>
            <Link href="/login">Log in</Link>
          </div>
        </nav>
      </div>
      <div className="b-foot-base">
        <span>&copy; {new Date().getFullYear()} IvyIn</span>
        <span>College consulting from students who just got in</span>
      </div>
    </footer>
  );
}

export type Art = "about" | "steps" | "events" | "services" | "resources" | "contact";

// Page-specific glyphs for the tilted panel. Each is a simple filled shape in IvyIn green.
const GLYPHS: Record<Art, ReactNode> = {
  about: (<><circle cx="36" cy="34" r="13" /><circle cx="68" cy="40" r="11" /><path d="M10 84C10 60 62 60 62 84Z" /><path d="M50 86C50 68 90 68 90 86Z" /></>),
  steps: (<><rect x="12" y="60" width="22" height="26" /><rect x="39" y="42" width="22" height="44" /><rect x="66" y="22" width="22" height="64" /></>),
  events: (<><path fillRule="evenodd" d="M12 22h76v64H12Z M22 44h56v32H22Z" /><rect x="26" y="10" width="9" height="22" /><rect x="65" y="10" width="9" height="22" /></>),
  services: (<><rect x="12" y="20" width="16" height="16" /><rect x="36" y="20" width="52" height="16" /><rect x="12" y="42" width="16" height="16" /><rect x="36" y="42" width="52" height="16" /><rect x="12" y="64" width="16" height="16" /><rect x="36" y="64" width="52" height="16" /></>),
  resources: (<><path d="M8 24C28 16 42 20 50 30V86C42 76 28 72 8 80Z" /><path d="M92 24C72 16 58 20 50 30V86C58 76 72 72 92 80Z" /></>),
  contact: <path d="M10 16h80v52H50L26 88V68H10Z" />,
};

// The tilted panel from the home page, smaller, with a glyph that matches the page.
export function Cut({ art, tilt = 1 }: { art: Art; tilt?: 1 | 2 | 3 }) {
  return (
    <div className={`mk-cut sm t${tilt}`} aria-hidden="true">
      <svg viewBox="0 0 100 100">{GLYPHS[art]}</svg>
      <i />
    </div>
  );
}

function ctaLink(c: { label: string; href: string }, className: string) {
  return <Link className={className} href={anchorHref(c.href)}>{titleCase(c.label)}</Link>;
}

// Renders CMS-driven page content. children appear after the cards and before the closing band.
export function PageBody({
  content,
  children,
  pills,
  art,
  tilt,
  afterHero,
  heroOnly,
}: {
  content: PageContent;
  children?: ReactNode;
  pills?: { lead: string; items: string[]; tail: string };
  art?: Art;
  tilt?: 1 | 2 | 3;
  afterHero?: ReactNode;
  heroOnly?: boolean;
}) {
  return (
    <>
      <section className="mk-hero rl-title" data-home={pills ? "" : undefined}>
        {art && !pills && <Cut art={art} tilt={tilt} />}
        <div className="mk-wrap">
          {content.eyebrow && <div className="mk-eyebrow">{content.eyebrow}</div>}
          <h1 data-hero-h1={pills ? "" : undefined}>{titleCase(content.headline)}</h1>
          {content.lede && <p className="mk-lede">{content.lede}</p>}
          {pills && (
            <p className="mk-pills">
              <span className="mk-pill p0">{pills.lead}</span>
              {pills.items.map((item, i) => (
                <span key={item} className={`mk-pill p${(i % 4) + 1}`}>{item}</span>
              ))}
              <span>{pills.tail}</span>
            </p>
          )}
          {(content.primary || content.secondary) && (
            <div className="mk-actions">
              {content.primary && ctaLink(content.primary, "mk-btn mk-btn-primary")}
              {content.secondary && ctaLink(content.secondary, "mk-btn mk-btn-ghost")}
            </div>
          )}
        </div>
      </section>

      {afterHero}

      {!heroOnly && (<>
      {content.sections.length > 0 && (
        <section className="mk-alt">
          <div className="mk-wrap mk-grid">
            {content.sections.map((s, i) => (
              <div className="mk-card" key={i}>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {children}

      {content.closing && (
        <section className="mk-band">
          <div className="mk-wrap">
            <h2>{content.closing.headline}</h2>
            <p>{content.closing.body}</p>
            {ctaLink(content.closing.cta, "mk-btn mk-btn-light")}
          </div>
        </section>
      )}
      </>)}
    </>
  );
}
