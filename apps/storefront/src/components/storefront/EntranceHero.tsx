'use client';

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { heroKeyReducer, prefersReducedData, splitHeadline } from '../../lib/hero-state';
import { HeroMotifs, LabelIcon } from './hero/HeroIcons';
import { buildStories, readSeen, type Story } from './hero/stories';
import type { HeroMotion } from './hero/hero-motion';
import type { ShaderController } from './hero/hero-shader';

const StoryViewer = lazy(() => import('./hero/StoryViewer'));

type NetworkConnection = EventTarget & { saveData?: boolean; effectiveType?: string };
const connection = () => (navigator as Navigator & { connection?: NetworkConnection }).connection;
const subscribeConnection = (onChange: () => void) => {
  const current = connection();
  current?.addEventListener('change', onChange);
  return () => current?.removeEventListener('change', onChange);
};
const noopSubscribe = () => () => {};
const readSeenSnapshot = () => JSON.stringify(readSeen());
const seenIds = (snapshot: string): string[] => { try { return JSON.parse(snapshot) as string[]; } catch { return []; } };
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

export type HeroImage = { src: string; alt: string; width?: number; height?: number };
export type HeroLabel = { slug: string; name: string; introSummary: string | null; image: HeroImage | null };
/** A real Medusa product for the collage and stories: handle, title, label slug and first image only. */
export type HeroProduct = { handle: string; title: string; label: string; image: HeroImage };

type Props = {
  headline: string;
  supportingCopy: string | null;
  image: HeroImage | null;
  secondaryCta: { href: string; label: string } | null;
  labels: HeroLabel[];
  /** Medusa products grouped into the collage and the mobile stories. Optional: the hero works without. */
  products?: HeroProduct[];
  /** Server-detected `Save-Data: on`; the client also checks navigator.connection. */
  saveData?: boolean;
};

const CARDS = 3;

/**
 * The Entrance hero (§5.2), v2. Server-rendered in its first state with a CSS colour field and a
 * CSS entrance, so the headline paints immediately. On the first interaction, and only when
 * motion is allowed, two lazy modules join: a WebGL colour field (hero-shader) and GSAP choreography
 * (hero-motion). Selecting a label re-casts tone, palette, copy and collage without navigation.
 * On phones the label index becomes a story rail with a full-screen viewer. Copy comes only from
 * Payload (gate D2) and products only from Medusa; nothing on screen is invented.
 */
export function EntranceHero({ headline, supportingCopy, image, secondaryCta, labels, products = [], saveData = false }: Props) {
  const [index, setIndex] = useState(0);
  const reducedData = useSyncExternalStore(subscribeConnection, () => saveData || prefersReducedData(connection()), () => saveData);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef<HeroMotion | null>(null);
  const shader = useRef<ShaderController | null>(null);
  const [storyOpen, setStoryOpen] = useState<number | null>(null);
  const [, refreshSeen] = useState(0);
  const seen = useSyncExternalStore(noopSubscribe, readSeenSnapshot, () => '[]');
  const ringRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const current = labels[index];
  const slug = current?.slug ?? 'lopaworld';
  const [line1, line2] = splitHeadline(headline);
  const stories = useMemo(() => buildStories(labels, products), [labels, products]);
  const cards = useMemo(() => {
    const pieces = products.filter((product) => product.label === slug).map((product) => ({ key: product.handle, image: product.image, href: `/p/${product.handle}`, title: product.title }));
    const lead = (!reducedData && current?.image) || image;
    const all = [...(lead ? [{ key: `lead-${lead.src}`, image: lead, href: current ? `/l/${current.slug}` : null, title: current?.name ?? '' }] : []), ...pieces];
    return all.slice(0, reducedData ? 1 : CARDS);
  }, [products, slug, reducedData, current, image]);

  const select = (next: number) => { setIndex(next); tabs.current[next]?.focus(); };

  // Lazy motion + shader. Skipped entirely for reduced motion; the shader is also skipped on Save-Data.
  useEffect(() => {
    if (reducedMotion || !root.current) return;
    let cancelled = false;
    const element = root.current;
    const canvasElement = canvas.current;
    const palette = () => ['--hero-a', '--hero-b', '--hero-c', '--hero-d'].map((name) => getComputedStyle(element).getPropertyValue(name));
    const load = () => {
      import('./hero/hero-motion').then(({ startHeroMotion }) => {
        if (cancelled) return;
        motion.current = startHeroMotion(element, { onPointer: (x, y) => shader.current?.pointer(x, y) });
      }).catch(() => { /* motion is an enhancement */ });
      if (!reducedData && canvasElement) {
        import('./hero/hero-shader').then(({ startHeroShader }) => {
          if (cancelled) return;
          shader.current = startHeroShader(canvasElement, palette());
        }).catch(() => { /* the CSS colour field stays */ });
      }
    };
    // Load on the visitor's first interaction, not during page load: the CSS colour field, ticker
    // and entrances already run, and the heavier layers would otherwise compete with the first paint
    // and inflate LCP/TBT (Lighthouse budget, ADR-015). Any pointer, scroll, touch or key starts them.
    const events = ['pointermove', 'pointerdown', 'scroll', 'touchstart', 'keydown', 'wheel'] as const;
    const trigger = () => { events.forEach((name) => window.removeEventListener(name, trigger)); if (!cancelled) load(); };
    events.forEach((name) => window.addEventListener(name, trigger, { once: true, passive: true }));
    return () => {
      cancelled = true;
      events.forEach((name) => window.removeEventListener(name, trigger));
      motion.current?.destroy(); motion.current = null;
      shader.current?.destroy(); shader.current = null;
      if (canvasElement) delete canvasElement.dataset.ready;
    };
  }, [reducedMotion, reducedData]);

  // Label change: recolour the shader and replay the label choreography.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const element = root.current;
    if (!element) return;
    shader.current?.setColors(['--hero-a', '--hero-b', '--hero-c', '--hero-d'].map((name) => getComputedStyle(element).getPropertyValue(name)));
    motion.current?.relabel();
  }, [slug]);

  const openStory = (storyIndex: number) => setStoryOpen(storyIndex);
  const onStoryLabel = useCallback((storySlug: string) => {
    const next = labels.findIndex((label) => label.slug === storySlug);
    if (next >= 0) setIndex(next);
  }, [labels]);
  const returnFocus = useRef<number | null>(null);
  const closeStory = (last: Story) => {
    returnFocus.current = Math.max(stories.findIndex((story) => story.id === last.id), 0);
    setStoryOpen(null);
    refreshSeen((n) => n + 1);
  };
  // After the viewer unmounts, hand focus to the ring of the story the visitor ended on.
  useEffect(() => {
    if (storyOpen !== null || returnFocus.current === null) return;
    const ring = ringRefs.current[returnFocus.current];
    returnFocus.current = null;
    const frame = window.requestAnimationFrame(() => ring?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [storyOpen]);

  const tickerNames = labels.length ? labels : [{ slug: 'lopaworld', name: 'Lopaworld' }];

  return <section ref={root} className="entrance-hero" data-label={slug} data-ground="ink" data-motion={reducedMotion ? 'off' : 'on'} aria-label="Campaign">
    <div className="entrance-hero-bg" aria-hidden="true">
      <span className="hero-blob hero-blob-a" /><span className="hero-blob hero-blob-b" /><span className="hero-blob hero-blob-c" /><span className="hero-blob hero-blob-d" />
      {!reducedMotion && !reducedData ? <canvas ref={canvas} className="entrance-hero-canvas" /> : null}
      <div className="entrance-hero-motifs-wrap" data-depth="0.5"><HeroMotifs className="entrance-hero-motifs" /></div>
      <span className="entrance-hero-grain" />
      <span className="entrance-hero-scrim" />
    </div>

    {stories.length > 1 && <nav className="story-rail" aria-label="Label stories">
      <ul>
        {stories.map((story, i) => <li key={story.id}>
          <button ref={(node) => { ringRefs.current[i] = node; }} type="button" className="story-ring" data-label={story.slug} data-seen={seenIds(seen).includes(story.id) ? 'true' : undefined} onClick={() => openStory(i)} aria-label={`Open the ${story.name} story`} aria-haspopup="dialog" style={{ '--i': i } as CSSProperties}>
            <span className="story-ring-art"><LabelIcon slug={story.slug} /></span>
            <span className="story-ring-name" aria-hidden="true">{story.id === 'welcome' ? 'Welcome' : story.name.replace(/^Lopa\s+/i, '')}</span>
          </button>
        </li>)}
      </ul>
    </nav>}

    <div className="entrance-hero-inner">
      <div className="entrance-hero-copy">
        <div>
          {current && labels.length > 1 && <p className="entrance-hero-kicker" aria-hidden="true">
            <span className="entrance-hero-kicker-icon"><LabelIcon slug={slug} /></span>
            <span>{String(index + 1).padStart(2, '0')} / {String(labels.length).padStart(2, '0')}</span>
          </p>}
          <h1 className="lw-display entrance-hero-headline">{line1}</h1>
          {line2 && <p className="lw-voice entrance-hero-voice">{line2}</p>}
          {supportingCopy && <p className="entrance-hero-support">{supportingCopy}</p>}
        </div>
        {(current || secondaryCta) && <div className="entrance-hero-foot">
          {current && <div className="entrance-hero-label" aria-live="polite">
            <p className="entrance-hero-name">{current.name}</p>
            {current.introSummary && <p className="lw-voice entrance-hero-line">{current.introSummary}</p>}
          </div>}
          <div className="entrance-hero-ctas">
            {current && <a className="entrance-cta" href={`/l/${current.slug}`}>Enter {current.name}<span className="entrance-cta-arrow" aria-hidden="true">→</span></a>}
            {secondaryCta && <a className="entrance-cta" data-variant="secondary" href={secondaryCta.href}>{secondaryCta.label}</a>}
          </div>
        </div>}
      </div>

      <div className="entrance-hero-collage" data-count={cards.length || 0}>
        {cards.length ? cards.map((card, i) => <div key={`${slug}-${card.key}`} className="hero-card" data-slot={i} data-depth={String(1 + i * 0.6)}>
          <div className="hero-card-float">
            <div className="hero-card-body">
              {card.href ? <a href={card.href} className="hero-card-link" tabIndex={-1} aria-hidden="true">
                <img src={card.image.src} alt="" width={card.image.width ?? 900} height={card.image.height ?? 1200} fetchPriority={i === 0 ? 'high' : 'auto'} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              </a> : <img src={card.image.src} alt="" width={card.image.width ?? 900} height={card.image.height ?? 1200} decoding="async" />}
              <span className="hero-sticker" data-slot={i}><LabelIcon slug={slug} /></span>
            </div>
          </div>
        </div>) : <div key={`${slug}-art`} className="hero-card hero-card-art" data-slot={0} data-depth="1.2">
          <div className="hero-card-float"><div className="hero-card-body"><LabelIcon slug={slug} className="hero-card-art-icon" /></div></div>
        </div>}
      </div>
    </div>

    <div className="entrance-ticker" aria-hidden="true">
      <div className="entrance-ticker-track">
        {[0, 1].map((copy) => <span key={copy} className="entrance-ticker-run">
          {[...tickerNames, ...tickerNames].map((label, n) => <span key={`${copy}-${n}-${label.slug}`} className="entrance-ticker-item" data-label={label.slug}><LabelIcon slug={label.slug} />{label.name}</span>)}
        </span>)}
      </div>
    </div>

    {labels.length > 1 && <div className="entrance-index" role="tablist" aria-label="Labels" onKeyDown={(event) => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      select(heroKeyReducer(index, event.key, labels.length));
    }}>
      {labels.map((label, i) => <button key={label.slug} ref={(node) => { tabs.current[i] = node; }} type="button" role="tab" id={`hero-tab-${label.slug}`}
        aria-selected={i === index} tabIndex={i === index ? 0 : -1} data-label={label.slug} onClick={() => setIndex(i)}>
        <span className="entrance-index-icon" aria-hidden="true"><LabelIcon slug={label.slug} /></span>
        <span className="entrance-index-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
        <span className="entrance-index-name">{label.name}</span>
      </button>)}
    </div>}

    {storyOpen !== null && <Suspense fallback={null}>
      <StoryViewer stories={stories} start={storyOpen} onClose={closeStory} onLabel={onStoryLabel} />
    </Suspense>}
  </section>;
}
