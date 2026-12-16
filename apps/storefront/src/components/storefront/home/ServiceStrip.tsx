import Link from 'next/link';
import type { CSSProperties } from 'react';
import type { PromiseIcon, ServicePromise } from '../../../lib/service-promises';

const A = 'var(--hero-a)';
const B = 'var(--hero-b)';
const C = 'var(--hero-c)';
const D = 'var(--hero-d)';
const PAPER = '#F7F6F3';

/** Original flat-colour service icons, drawn in the house palette. Decorative. */
const GLYPHS: Record<PromiseIcon, React.ReactElement> = {
  delivery: <>
    <rect x="4" y="18" width="34" height="24" rx="4" fill={A} />
    <path d="M38 26h10l8 9v7H38z" fill={B} />
    <rect x="42" y="29" width="7" height="6" rx="1.5" fill={PAPER} />
    <circle cx="16" cy="45" r="6" fill={C} /><circle cx="16" cy="45" r="2.5" fill={PAPER} />
    <circle cx="46" cy="45" r="6" fill={C} /><circle cx="46" cy="45" r="2.5" fill={PAPER} />
    <path d="M10 26h16M10 32h10" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
    <circle cx="54" cy="14" r="4" fill={D} />
  </>,
  returns: <>
    <path d="M12 24l20-10 20 10v22L32 56 12 46z" fill={A} />
    <path d="M12 24l20 10 20-10" fill="none" stroke={PAPER} strokeWidth="3" strokeLinejoin="round" />
    <path d="M32 34v22" stroke={PAPER} strokeWidth="3" />
    <path d="M46 6a12 12 0 11-14 4" fill="none" stroke={B} strokeWidth="4" strokeLinecap="round" />
    <path d="M28 4l5 7-8 2z" fill={B} />
    <circle cx="8" cy="12" r="3.5" fill={D} />
  </>,
  secure: <>
    <path d="M32 4l22 8v16c0 14-9 25-22 30C19 53 10 42 10 28V12z" fill={A} />
    <path d="M32 10l16 6v12c0 10-6 18-16 22z" fill={B} />
    <rect x="22" y="28" width="20" height="16" rx="3" fill={PAPER} />
    <path d="M26 28v-4a6 6 0 0112 0v4" fill="none" stroke={PAPER} strokeWidth="3.5" />
    <circle cx="32" cy="36" r="2.5" fill={C} />
  </>,
  support: <>
    <path d="M6 12a6 6 0 016-6h30a6 6 0 016 6v18a6 6 0 01-6 6H22l-10 9v-9a6 6 0 01-6-6z" fill={A} />
    <path d="M22 30a6 6 0 016-6h24a6 6 0 016 6v14a6 6 0 01-6 6v8l-9-8H28a6 6 0 01-6-6z" fill={B} />
    <circle cx="32" cy="37" r="2.6" fill={PAPER} /><circle cx="40" cy="37" r="2.6" fill={PAPER} /><circle cx="48" cy="37" r="2.6" fill={PAPER} />
    <path d="M14 16h20M14 22h12" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
  </>,
  measure: <>
    <rect x="6" y="22" width="52" height="20" rx="4" fill={A} transform="rotate(-18 32 32)" />
    <path d="M14 30v6M20 28v4M26 26v6M32 24v4M38 22v6M44 20v4M50 18v6" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" transform="rotate(-18 32 32) translate(0 4)" />
    <circle cx="50" cy="50" r="7" fill={B} /><circle cx="12" cy="12" r="4" fill={C} />
  </>,
  gift: <>
    <rect x="8" y="24" width="48" height="32" rx="4" fill={A} />
    <rect x="6" y="18" width="52" height="10" rx="3" fill={B} />
    <rect x="28" y="18" width="8" height="38" fill={C} />
    <path d="M32 18c-4-10-16-10-14-2 1 3 8 3 14 2zM32 18c4-10 16-10 14-2-1 3-8 3-14 2z" fill={D} />
  </>,
};

export function ServiceIcon({ icon }: { icon: PromiseIcon }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">{GLYPHS[icon]}</svg>;
}

/**
 * Delivery, returns, payment and support promises, like a theme's service strip. Content is
 * Payload-editable (Service promises global) with starter copy until the owner saves their own.
 * `compact` is the product-page version under the purchase details.
 */
export function ServiceStrip({ items, compact = false }: { items: ServicePromise[]; compact?: boolean }) {
  if (!items.length) return null;
  return <section className={`service-strip${compact ? ' service-strip-compact' : ''}`} aria-label="Delivery, returns and support">
    <ul className="service-strip-list" data-count={items.length}>
      {items.map((item, index) => {
        const body = <>
          <span className="service-icon"><ServiceIcon icon={item.icon} /></span>
          <span className="service-text">
            <span className="service-title">{item.title}</span>
            <span className="service-detail">{item.detail}</span>
          </span>
        </>;
        return <li key={`${item.icon}-${item.title}`} className="service-item" style={{ '--i': index } as CSSProperties}>
          {item.url ? <Link href={item.url} className="service-link">{body}<span className="service-more" aria-hidden="true">→</span></Link> : <div className="service-link">{body}</div>}
        </li>;
      })}
    </ul>
  </section>;
}
