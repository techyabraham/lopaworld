import type { HeroImage, HeroLabel, HeroProduct } from '../EntranceHero';

export type StorySlide =
  | { kind: 'welcome' }
  | { kind: 'labels' }
  | { kind: 'intro'; text: string; image: HeroImage | null }
  | { kind: 'piece'; image: HeroImage; title: string; href: string };

export type Story = { id: string; slug: string; name: string; href: string | null; slides: StorySlide[] };

const PIECES_PER_STORY = 4;

/**
 * Builds the story reel from CMS labels and Medusa products only. A label with neither an intro
 * line, an image nor products still gets one icon slide with its name and link: nothing invented.
 */
export function buildStories(labels: HeroLabel[], products: HeroProduct[]): Story[] {
  const welcome: Story = { id: 'welcome', slug: 'lopaworld', name: 'Lopaworld', href: null, slides: [{ kind: 'welcome' }, ...(labels.length ? [{ kind: 'labels' } as const] : [])] };
  const labelStories = labels.map<Story>((label) => {
    const pieces = products.filter((product) => product.label === label.slug).slice(0, PIECES_PER_STORY)
      .map<StorySlide>((product) => ({ kind: 'piece', image: product.image, title: product.title, href: `/p/${product.handle}` }));
    const intro: StorySlide[] = label.introSummary || !pieces.length ? [{ kind: 'intro', text: label.introSummary ?? '', image: label.image }] : [];
    return { id: label.slug, slug: label.slug, name: label.name, href: `/l/${label.slug}`, slides: [...intro, ...pieces] };
  });
  return [welcome, ...labelStories];
}

export const STORY_SEEN_KEY = 'lopaworld-stories-seen';

export function readSeen(): string[] {
  try { return JSON.parse(sessionStorage.getItem(STORY_SEEN_KEY) ?? '[]') as string[]; } catch { return []; }
}

export function markSeen(id: string) {
  try {
    const seen = new Set(readSeen());
    seen.add(id);
    sessionStorage.setItem(STORY_SEEN_KEY, JSON.stringify([...seen]));
  } catch { /* storage blocked: rings simply stay unseen */ }
}
