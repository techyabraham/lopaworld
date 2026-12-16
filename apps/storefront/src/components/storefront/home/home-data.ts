import { LABELS } from '@lopaworld/types';
import type { CMSRecord } from '../../../lib/cms';
import type { StoreProduct } from '../../../lib/store';
import { record, text } from '../content';

const labelSlugs = new Set<string>(LABELS.map(({ slug }) => slug));

/** Picks the spotlight: the first piece of a curated collection, else the newest piece with two or more photos and a price. */
export function pickSpotlight(curated: StoreProduct[], newest: StoreProduct[]): StoreProduct | null {
  const usable = (product: StoreProduct) => (product.images?.length ?? 0) >= 1 && (product.variants ?? []).some((variant) => variant.calculated_price?.calculated_amount !== undefined);
  return curated.find(usable)
    ?? newest.find((product) => usable(product) && (product.images?.length ?? 0) >= 2)
    ?? newest.find(usable)
    ?? null;
}

export type Testimonial = { id: string; quote: string; name: string; location: string | null; label: string | null; productHandle: string | null; rating: number | null; photo: { src: string; alt: string } | null };

/** Published testimonials with recorded consent only; anything incomplete is dropped. */
export function toTestimonials(records: CMSRecord[]): Testimonial[] {
  return records.flatMap((entry) => {
    const quote = text(entry.quote);
    const name = text(entry.customerName);
    if (!quote || !name || entry.consentConfirmed !== true) return [];
    const photo = record(entry.photo);
    const src = text(photo?.url);
    const rating = typeof entry.rating === 'number' && entry.rating >= 1 && entry.rating <= 5 ? Math.round(entry.rating) : null;
    const label = text(entry.label);
    return [{ id: String(entry.id), quote, name, location: text(entry.location), label: label && labelSlugs.has(label) ? label : null, productHandle: text(entry.productHandle), rating, photo: src ? { src, alt: '' } : null }];
  });
}

