/**
 * Original flat-colour label icons and West African-inspired motifs for the Entrance hero.
 * Drawn for Lopaworld from simple geometry; no third-party artwork. Purely decorative, so every
 * SVG is aria-hidden and the accessible name always comes from the surrounding control.
 */
import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { slug: string };

/** Palette roles: --hero-a/b/c/d are set per label in CSS, so one icon recolours with the label. */
const A = 'var(--hero-a)';
const B = 'var(--hero-b)';
const C = 'var(--hero-c)';
const D = 'var(--hero-d)';
const INK = '#0F0E0D';
const PAPER = '#F7F6F3';

function Gown() {
  return <>
    <path d="M24 8h16l-3 12h-10z" fill={B} />
    <path d="M27 20h10l13 34H14z" fill={A} />
    <path d="M27 20h10l3 8H24z" fill={C} />
    <circle cx="32" cy="38" r="3" fill={PAPER} />
    <path d="M50 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill={D} />
  </>;
}

function AgbadaFan() {
  return <>
    <path d="M32 54L8 22a28 28 0 0148 0z" fill={A} />
    <path d="M32 54L14 18a28 28 0 0136 0z" fill={B} />
    <path d="M32 54L22 14a28 28 0 0120 0z" fill={C} />
    <circle cx="32" cy="54" r="4" fill={D} />
    <path d="M20 30h24M24 38h16" stroke={PAPER} strokeWidth="2.5" strokeLinecap="round" />
  </>;
}

function BowTie() {
  return <>
    <path d="M6 18l22 10v8L6 46z" fill={A} />
    <path d="M58 18L36 28v8l22 10z" fill={B} />
    <rect x="26" y="25" width="12" height="14" rx="3" fill={C} />
    <path d="M12 26l8 4M12 38l8-4M52 26l-8 4M52 38l-8-4" stroke={PAPER} strokeWidth="2" strokeLinecap="round" />
    <circle cx="32" cy="12" r="3" fill={D} />
  </>;
}

function Sneaker() {
  return <>
    <path d="M6 40c0-8 4-14 10-14l8 4 10-6c4 6 10 8 18 9 4 1 6 4 6 7v2H6z" fill={A} />
    <rect x="6" y="42" width="52" height="8" rx="3" fill={PAPER} />
    <path d="M20 31l4 6M26 28l4 6M32 25l4 6" stroke={B} strokeWidth="3" strokeLinecap="round" />
    <path d="M44 34c4 1 8 2 10 5" stroke={C} strokeWidth="3" strokeLinecap="round" fill="none" />
    <circle cx="14" cy="14" r="5" fill={D} />
  </>;
}

function Dress() {
  return <>
    <path d="M22 6l4 10h12l4-10" stroke={C} strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M24 16h16l-2 10 12 28H14l12-28z" fill={A} />
    <path d="M18 44h28l2 6H16z" fill={B} />
    <path d="M26 26h12" stroke={PAPER} strokeWidth="3" strokeLinecap="round" />
    <circle cx="52" cy="14" r="4" fill={D} />
    <circle cx="10" cy="22" r="2.5" fill={D} />
  </>;
}

function VeilRing() {
  return <>
    <path d="M32 6c-14 0-20 14-20 30 0 8 2 14 4 18h32c2-4 4-10 4-18C52 20 46 6 32 6z" fill={A} opacity="0.85" />
    <path d="M32 6c-8 0-12 12-12 26 0 10 2 18 4 22h16c2-4 4-12 4-22 0-14-4-26-12-26z" fill={B} />
    <circle cx="32" cy="40" r="9" fill="none" stroke={C} strokeWidth="4" />
    <path d="M28 28l4-6 4 6-4 3z" fill={D} />
  </>;
}

function HouseStar() {
  return <>
    <path d="M32 4l7 17 18 1-14 11 5 18-16-10-16 10 5-18L7 22l18-1z" fill={A} />
    <path d="M32 14l4 10 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill={B} />
    <circle cx="32" cy="30" r="4" fill={C} />
    <circle cx="54" cy="52" r="4" fill={D} />
    <circle cx="10" cy="52" r="3" fill={C} />
  </>;
}

const ICONS: Record<string, () => React.ReactElement> = {
  next: Gown,
  trybe: AgbadaFan,
  prime: BowTie,
  men: Sneaker,
  fashion: Dress,
  bridal: VeilRing,
  lopaworld: HouseStar,
};

/** A label's icon. Unknown slugs fall back to the house star. */
export function LabelIcon({ slug, ...props }: IconProps) {
  const Glyph = ICONS[slug] ?? HouseStar;
  return <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" {...props}><Glyph /></svg>;
}

/**
 * Motif layer: adire-style concentric circles, a zig-zag band, a sun and scattered diamonds.
 * Stroke paths carry `data-draw` so the motion layer can draw them in; filled shapes carry
 * `data-pop` so they can scale in. With motion off they simply render, fully drawn.
 */
export function HeroMotifs({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g fill="none" strokeLinecap="round" strokeWidth="6">
      <circle data-draw cx="1040" cy="150" r="90" stroke={A} />
      <circle data-draw cx="1040" cy="150" r="62" stroke={B} />
      <circle data-draw cx="1040" cy="150" r="34" stroke={C} />
      <path data-draw d="M40 690l40-40 40 40 40-40 40 40 40-40 40 40 40-40 40 40" stroke={B} />
      <path data-draw d="M40 730l40-40 40 40 40-40 40 40 40-40 40 40 40-40 40 40" stroke={D} />
      <path data-draw d="M760 760c40-60 120-60 160 0s120 60 160 0" stroke={A} />
      <path data-draw d="M90 120h120M90 150h80M90 180h140" stroke={C} />
    </g>
    <g>
      <g data-pop transform="translate(620 90)">
        <circle r="26" fill={D} />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x="-3" y="-48" width="6" height="14" rx="3" fill={D} transform={`rotate(${i * 30})`} />)}
      </g>
      <path data-pop d="M300 300l18 18-18 18-18-18z" fill={A} />
      <path data-pop d="M1120 520l14 14-14 14-14-14z" fill={C} />
      <path data-pop d="M520 690l12 12-12 12-12-12z" fill={B} />
      <circle data-pop cx="180" cy="420" r="10" fill={D} />
      <circle data-pop cx="960" cy="420" r="8" fill={A} />
      <circle data-pop cx="700" cy="560" r="6" fill={PAPER} />
      <circle data-pop cx="380" cy="80" r="7" fill={INK} opacity="0.35" />
    </g>
  </svg>;
}
