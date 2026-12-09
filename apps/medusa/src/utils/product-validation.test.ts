import { describe, expect, it } from 'vitest';
import { validateProductForPublishing, type PublishedProductCandidate } from './product-validation';

/** The shape Query returns inside the publish hook: option values are { id, value } records. */
const fromQuery = (): PublishedProductCandidate => ({
  id: 'prod_1',
  title: 'Mustard Embroidered Set',
  status: 'published',
  metadata: { label: 'fashion', image_alt_texts: ['Model in the mustard set.'] },
  images: [{ url: 'https://example.com/a.jpg' }],
  options: [
    { title: 'Size', values: [{ id: 'optval_1', value: 'UK 10' }, { id: 'optval_2', value: 'UK 12' }] as unknown[] },
    { title: 'Colour', values: [{ id: 'optval_3', value: 'Mustard' }] as unknown[] },
  ],
  variants: [
    { title: 'UK 10 / Mustard', sku: 'DEMO-1', options: [{ value: 'UK 10' }, { value: 'Mustard' }], prices: [{ currency_code: 'ngn', amount: 120000 }] },
    { title: 'UK 12 / Mustard', sku: 'DEMO-2', options: [{ value: 'UK 12' }, { value: 'Mustard' }], prices: [{ currency_code: 'ngn', amount: 120000 }] },
  ],
});

describe('validateProductForPublishing', () => {
  it('accepts option values as Query returns them ({ id, value } records)', () => {
    expect(validateProductForPublishing(fromQuery())).toEqual([]);
  });

  it('accepts option values as plain strings', () => {
    const product = fromQuery();
    product.options = [{ title: 'Size', values: ['UK 10', 'UK 12'] }, { title: 'Colour', values: ['Mustard'] }];
    expect(validateProductForPublishing(product)).toEqual([]);
  });

  it('still rejects an option with an empty value', () => {
    const product = fromQuery();
    product.options = [{ title: 'Size', values: [{ id: 'optval_1', value: ' ' }] as unknown[] }, { title: 'Colour', values: ['Mustard'] }];
    expect(validateProductForPublishing(product)).toContain('Mustard Embroidered Set: product option 1 needs at least one non-empty value.');
  });

  it('still requires a label, alt text and an NGN price', () => {
    const product = fromQuery();
    product.metadata = {};
    product.variants![0].prices = [];
    const errors = validateProductForPublishing(product);
    expect(errors.some((error) => error.includes('metadata.label'))).toBe(true);
    expect(errors.some((error) => error.includes('alternative text'))).toBe(true);
    expect(errors.some((error) => error.includes('positive NGN price'))).toBe(true);
  });
});
