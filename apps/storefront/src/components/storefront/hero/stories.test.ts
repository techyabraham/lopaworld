import { describe, expect, it } from 'vitest';
import { buildStories } from './stories';

const labels = [
  { slug: 'fashion', name: 'Lopa Fashion', introSummary: null, image: null },
  { slug: 'bridal', name: 'Lopa Bridal', introSummary: 'From the CMS.', image: { src: '/b.jpg', alt: '' } },
  { slug: 'men', name: 'Lopa Men', introSummary: null, image: null },
];
const product = (handle: string, label: string) => ({ handle, title: handle.toUpperCase(), label, image: { src: `/${handle}.jpg`, alt: handle } });

describe('buildStories', () => {
  it('opens with the welcome story, then one story per label in order', () => {
    const stories = buildStories(labels, []);
    expect(stories.map((story) => story.id)).toEqual(['welcome', 'fashion', 'bridal', 'men']);
    expect(stories[0].slides.map((slide) => slide.kind)).toEqual(['welcome', 'labels']);
    expect(stories[0].href).toBeNull();
    expect(stories[1].href).toBe('/l/fashion');
  });

  it('uses only real products for piece slides, capped at four, linking to the product page', () => {
    const products = ['a', 'b', 'c', 'd', 'e'].map((handle) => product(handle, 'fashion')).concat(product('x', 'men'));
    const fashion = buildStories(labels, products)[1];
    expect(fashion.slides).toHaveLength(4);
    expect(fashion.slides[0]).toEqual({ kind: 'piece', image: products[0].image, title: 'A', href: '/p/a' });
  });

  it('adds a CMS intro slide only when there is copy, or as the sole slide when a label has nothing else', () => {
    const stories = buildStories(labels, [product('p', 'bridal'), product('q', 'fashion')]);
    expect(stories[2].slides.map((slide) => slide.kind)).toEqual(['intro', 'piece']);
    expect(stories[1].slides.map((slide) => slide.kind)).toEqual(['piece']);
    // A label with no copy and no products gets one icon slide with an empty text: nothing invented.
    expect(stories[3].slides).toEqual([{ kind: 'intro', text: '', image: null }]);
  });

  it('drops the label grid from the welcome story when there are no labels', () => {
    expect(buildStories([], [])[0].slides).toEqual([{ kind: 'welcome' }]);
  });
});
