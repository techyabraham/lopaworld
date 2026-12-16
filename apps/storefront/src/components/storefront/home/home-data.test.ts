import { describe, expect, it } from 'vitest';
import type { StoreProduct } from '../../../lib/store';
import { pickSpotlight, toTestimonials } from './home-data';

const product = (handle: string, images: number, priced = true) => ({
  id: handle, handle, title: handle,
  images: Array.from({ length: images }, (_, i) => ({ url: `/${handle}-${i}.jpg` })),
  variants: [{ calculated_price: priced ? { calculated_amount: 1000, currency_code: 'ngn' } : undefined }],
}) as unknown as StoreProduct;

describe('pickSpotlight', () => {
  it('prefers the curated spotlight collection', () => {
    expect(pickSpotlight([product('curated', 1)], [product('new', 3)])?.handle).toBe('curated');
  });
  it('otherwise takes the newest priced piece with two or more photos', () => {
    expect(pickSpotlight([], [product('one-photo', 1), product('unpriced', 3, false), product('two-photos', 2)])?.handle).toBe('two-photos');
  });
  it('falls back to any priced piece with a photo, and to nothing at all', () => {
    expect(pickSpotlight([], [product('unpriced', 3, false), product('one-photo', 1)])?.handle).toBe('one-photo');
    expect(pickSpotlight([], [product('bare', 0)])).toBeNull();
  });
});

describe('toTestimonials', () => {
  const base = { id: '1', quote: 'It fit perfectly.', customerName: 'Adaeze O.', consentConfirmed: true };
  it('keeps complete, consented testimonials and normalises optional fields', () => {
    expect(toTestimonials([{ ...base, location: 'Lagos', label: 'bridal', rating: 4.6, photo: { url: '/p.jpg' } }])).toEqual([
      { id: '1', quote: 'It fit perfectly.', name: 'Adaeze O.', location: 'Lagos', label: 'bridal', productHandle: null, rating: 5, photo: { src: '/p.jpg', alt: '' } },
    ]);
  });
  it('drops anything without consent, a quote or a name, and ignores unknown labels and bad ratings', () => {
    const result = toTestimonials([
      { ...base, consentConfirmed: false },
      { ...base, quote: '' },
      { ...base, customerName: undefined },
      { ...base, id: '2', label: 'not-a-label', rating: 9 },
    ]);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: '2', label: null, rating: null });
  });
});
