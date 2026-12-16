import Link from 'next/link';

/** Shared section heading: eyebrow, display title with an optional italic voice tail, optional link. */
export function SectionHead({ id, eyebrow, title, voice, link }: { id: string; eyebrow?: string; title: string; voice?: string; link?: { href: string; label: string } | null }) {
  return <header className="home-head" data-reveal-section>
    <div>
      {eyebrow && <p className="lw-eyebrow home-head-eyebrow">{eyebrow}</p>}
      <h2 id={id} className="lw-display home-head-title">{title}{voice && <> <span className="lw-voice home-head-voice">{voice}</span></>}</h2>
    </div>
    {link && <Link className="home-head-link" href={link.href}>{link.label}<span aria-hidden="true"> →</span></Link>}
  </header>;
}
