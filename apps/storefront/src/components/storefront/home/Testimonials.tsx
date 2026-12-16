import Link from 'next/link';
import type { CSSProperties } from 'react';
import { LABELS } from '@lopaworld/types';
import { LabelIcon } from '../hero/HeroIcons';
import type { Testimonial } from './home-data';
export { toTestimonials, type Testimonial } from './home-data';
import { SectionHead } from './SectionHead';

const labelNames = new Map<string, string>(LABELS.map(({ slug, name }) => [slug, name]));

function Stars({ rating }: { rating: number }) {
  return <span className="testimonial-stars" role="img" aria-label={`Rated ${rating} out of 5`}>
    {Array.from({ length: 5 }, (_, i) => <svg key={i} viewBox="0 0 20 20" aria-hidden="true" data-on={i < rating || undefined}><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" /></svg>)}
  </span>;
}

/**
 * "In their words": customer testimonials from Payload. Hidden until one is published. Desktop
 * gets a slow, pausable marquee (duplicated for a seamless loop, the copy hidden from assistive
 * tech); phones and reduced motion get a swipeable, snapping row.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  const loop = items.length >= 3;
  const card = (item: Testimonial, index: number, copy = false) => <li key={`${copy ? 'copy-' : ''}${item.id}`} className="testimonial" data-label={item.label ?? 'lopaworld'} aria-hidden={copy || undefined} style={{ '--i': index } as CSSProperties}>
    <figure>
      <span className="testimonial-mark" aria-hidden="true">“</span>
      {item.rating && <Stars rating={item.rating} />}
      <blockquote><p>{item.quote}</p></blockquote>
      <figcaption>
        <span className="testimonial-avatar" aria-hidden="true">{item.photo ? <img src={item.photo.src} alt="" width="96" height="96" loading="lazy" decoding="async" /> : <span>{item.name.trim().charAt(0).toUpperCase()}</span>}</span>
        <span className="testimonial-who">
          <span className="testimonial-name">{item.name}</span>
          {item.location && <span className="testimonial-place">{item.location}</span>}
        </span>
        {item.label && (item.productHandle && !copy
          ? <Link className="testimonial-label" href={`/p/${item.productHandle}`}><LabelIcon slug={item.label} />{labelNames.get(item.label)}</Link>
          : <span className="testimonial-label"><LabelIcon slug={item.label} />{labelNames.get(item.label)}</span>)}
      </figcaption>
    </figure>
  </li>;
  return <section className="home-section testimonials-section" aria-labelledby="testimonials-heading">
    <SectionHead id="testimonials-heading" eyebrow="Worn by you" title="In their" voice="words" />
    <div className="testimonials-viewport" data-loop={loop || undefined}>
      <ul className="testimonials-track">
        {items.map((item, index) => card(item, index))}
        {loop && items.map((item, index) => card(item, index, true))}
      </ul>
    </div>
  </section>;
}
