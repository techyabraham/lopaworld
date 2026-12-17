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
  /** Auto-advance the slides (default true). The dev gallery turns it off so its audits see a still hero. */
  autoplay?: boolean;
};

const CARDS = 3;
/** Time each slide stays before the hero moves on. */
const SLIDE_MS = 6500;

type Slide = { slug: string; name: string; title: string; voice: string | null; support: string | null; cta: { href: string; label: string } | null; image: HeroImage | null };

/** The house slide first (CMS headline and copy), then one slide per label (name and CMS intro). */
function buildSlides(headline: string, supportingCopy: string | null, image: HeroImage | null, labels: HeroLabel[]): Slide[] {
  const [line1, line2] = splitHeadline(headline);
  const house: Slide = { slug: 'lopaworld', name: 'Lopaworld', title: line1, voice: line2, support: supportingCopy, cta: null, image };
  return [house, ...labels.map((label) => ({ slug: label.slug, name: label.name, title: label.name, voice: label.introSummary, support: null, cta: { href: `/l/${label.slug}`, label: `Enter ${label.name}` }, image: label.image }))];
}

/**
 * The Entrance hero (§5.2), v3: an endless slider. The house slide comes first, then one slide per
 * label, each re-casting tone, palette, copy, collage and a colour wash; it loops forever. It
 * advances every 6.5s while on screen and not hovered or focused, can be paused (WCAG 2.2.2),
 * swiped on touch, stepped with arrows, or picked from the slide tabs (arrow keys, Home, End).
 * Reduced motion starts paused. Server-rendered on the house slide with a CSS colour field, so the
 * headline paints at once; the WebGL field and GSAP ambient layers load on first interaction.
 * On phones a story rail sits above. Copy comes only from Payload, products only from Medusa.
 */
export function EntranceHero({ headline, supportingCopy, image, secondaryCta, labels, products = [], saveData = false, autoplay = true }: Props) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [changes, setChanges] = useState(0);
  const reducedData = useSyncExternalStore(subscribeConnection, () => saveData || prefersReducedData(connection()), () => saveData);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedMotionQuery).matches, () => false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const [engaged, setEngaged] = useState(false);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const motion = useRef<HeroMotion | null>(null);
  const shader = useRef<ShaderController | null>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [storyOpen, setStoryOpen] = useState<number | null>(null);
  const [, refreshSeen] = useState(0);
  const seen = useSyncExternalStore(noopSubscribe, readSeenSnapshot, () => '[]');
  const ringRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const slides = useMemo(() => buildSlides(headline, supportingCopy, image, labels), [headline, supportingCopy, image, labels]);
  const slide = slides[index] ?? slides[0];
  const slug = slide.slug;
  const isHouse = index === 0;
  const many = slides.length > 1;
  const stories = useMemo(() => buildStories(labels, products), [labels, products]);
  const cards = useMemo(() => {
    // The house slide mixes one piece from each label; a label slide shows its own pieces.
    const pool = isHouse
      ? labels.flatMap((label) => products.find((product) => product.label === label.slug) ?? [])
      : products.filter((product) => product.label === slug);
    const pieces = pool.map((product) => ({ key: product.handle, image: product.image, href: `/p/${product.handle}`, title: product.title }));
    const lead = (!reducedData || isHouse) && slide.image ? slide.image : null;
    const all = [...(lead ? [{ key: `lead-${lead.src}`, image: lead, href: isHouse ? null : `/l/${slug}`, title: slide.name }] : []), ...pieces];
    return all.slice(0, reducedData ? 1 : CARDS);
  }, [products, labels, slug, isHouse, reducedData, slide]);

  const isPaused = paused ?? reducedMotion;
  const running = autoplay && many && engaged && !isPaused && !hovered && !focused && onScreen && storyOpen === null;

  const go = useCallback((next: number, dir: 1 | -1) => {
    setDirection(dir);
    setChanges((n) => n + 1);
    setIndex(((next % slides.length) + slides.length) % slides.length);
  }, [slides.length]);
  const step = (dir: 1 | -1) => go(index + dir, dir);
  const select = (next: number) => { go(next, next >= index ? 1 : -1); tabs.current[next]?.focus(); };

  // Auto-advance starts on the visitor's first interaction (any pointer, scroll, touch or key), like
  // the motion layers: slide changes then never land inside the page-load measurement window.
  useEffect(() => {
    const events = ['pointermove', 'pointerdown', 'scroll', 'touchstart', 'keydown', 'wheel'] as const;
    const engage = () => { events.forEach((name) => window.removeEventListener(name, engage)); setEngaged(true); };
    events.forEach((name) => window.addEventListener(name, engage, { once: true, passive: true }));
    return () => events.forEach((name) => window.removeEventListener(name, engage));
  }, []);

  // Pause while the hero is off screen or the tab is hidden.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting && !document.hidden), { threshold: 0.25 });
    observer.observe(element);
    const onVisibility = () => setOnScreen(!document.hidden && element.getBoundingClientRect().bottom > 0);
    document.addEventListener('visibilitychange', onVisibility);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility); };
  }, []);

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
    // Load on the visitor's first interaction, not during page load: the CSS colour field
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

  // Slide change: recolour the shader and replay the ambient choreography.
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
    const next = slides.findIndex((entry, i) => i > 0 && entry.slug === storySlug);
    if (next >= 0) setIndex(next);
  }, [slides]);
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


  return <section
    ref={root}
    className="entrance-hero"
    data-label={slug}
    data-ground="ink"
    data-motion={reducedMotion ? 'off' : 'on'}
    data-changed={changes > 0 || undefined}
    data-dir={direction === 1 ? 'next' : 'prev'}
    aria-roledescription={many ? 'carousel' : undefined}
    aria-label="Campaign"
    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovered(false); }}
    onFocus={(event) => { if ((event.target as HTMLElement).matches(':focus-visible')) setFocused(true); }}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocused(false); }}
  >
    <div className="entrance-hero-bg" aria-hidden="true">
      <span className="hero-blob hero-blob-a" /><span className="hero-blob hero-blob-b" /><span className="hero-blob hero-blob-c" /><span className="hero-blob hero-blob-d" />
      {!reducedMotion && !reducedData ? <canvas ref={canvas} className="entrance-hero-canvas" /> : null}
      {changes > 0 && <span key={`wash-${changes}`} className="entrance-wash" />}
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

    <div
      className="entrance-hero-inner"
      id="entrance-slide"
      role={many ? 'tabpanel' : undefined}
      aria-labelledby={many ? `hero-tab-${slug}` : undefined}
      aria-roledescription={many ? 'slide' : undefined}
      onPointerDown={(event) => { if (event.pointerType !== 'mouse') swipe.current = { x: event.clientX, y: event.clientY }; }}
      onPointerUp={(event) => {
        const start = swipe.current;
        swipe.current = null;
        if (!start || !many) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
      }}
      onPointerCancel={() => { swipe.current = null; }}
    >
      {/* Every slide's copy is stacked in one grid cell, so the block keeps the height of the tallest
          slide and changing slides never shifts the page (CLS). Only the active copy is visible. */}
      <h1 className="visually-hidden">{slides[0].title}</h1>
      <div className="entrance-hero-copies">
        {slides.map((entry, i) => {
          const active = i === index;
          const primary = entry.cta ?? secondaryCta;
          const extra = entry.cta ? secondaryCta : null;
          return <div key={entry.slug} className="entrance-hero-copy" data-active={active || undefined} aria-hidden={active ? undefined : true} inert={!active}>
            <div>
              {many && <p className="entrance-hero-kicker" aria-hidden="true">
                <span className="entrance-hero-kicker-icon"><LabelIcon slug={entry.slug} /></span>
                <span>{String(i + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
              </p>}
              <p className="lw-display entrance-hero-headline">{entry.title}</p>
              {entry.voice && <p className="lw-voice entrance-hero-voice">{entry.voice}</p>}
              {entry.support && <p className="entrance-hero-support">{entry.support}</p>}
            </div>
            {(primary || extra) && <div className="entrance-hero-foot">
              <div className="entrance-hero-ctas">
                {primary && <a className="entrance-cta" href={primary.href}>{primary.label}<span className="entrance-cta-arrow" aria-hidden="true">→</span></a>}
                {extra && <a className="entrance-cta" data-variant="secondary" href={extra.href}>{extra.label}</a>}
              </div>
            </div>}
          </div>;
        })}
      </div>

      <div className="entrance-hero-collage" data-count={cards.length || 0}>
        {cards.length ? cards.map((card, i) => <div key={`${slug}-${card.key}`} className="hero-card" data-slot={i} data-depth={String(1 + i * 0.6)}>
          <div className="hero-card-float">
            <div className="hero-card-body">
              {card.href ? <a href={card.href} className="hero-card-link" tabIndex={-1} aria-hidden="true">
                <img src={card.image.src} alt="" width={card.image.width ?? 900} height={card.image.height ?? 1200} fetchPriority={i === 0 && !changes ? 'high' : 'auto'} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              </a> : <img src={card.image.src} alt="" width={card.image.width ?? 900} height={card.image.height ?? 1200} decoding="async" />}
              <span className="hero-sticker" data-slot={i}><LabelIcon slug={isHouse ? (products.find((product) => product.image.src === card.image.src)?.label ?? 'lopaworld') : slug} /></span>
            </div>
          </div>
        </div>) : <div key={`${slug}-art`} className="hero-card hero-card-art" data-slot={0} data-depth="1.2">
          <div className="hero-card-float"><div className="hero-card-body"><LabelIcon slug={slug} className="hero-card-art-icon" /></div></div>
        </div>}
      </div>
    </div>

    {many && <div className="entrance-foot">
      <div className="entrance-index" role="tablist" aria-label="Slides" onKeyDown={(event) => {
        if (!['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        select(heroKeyReducer(index, event.key, slides.length));
      }}>
        {slides.map((entry, i) => <button key={entry.slug} ref={(node) => { tabs.current[i] = node; }} type="button" role="tab" id={`hero-tab-${entry.slug}`} aria-controls="entrance-slide"
          aria-selected={i === index} tabIndex={i === index ? 0 : -1} data-label={entry.slug} onClick={() => { if (i !== index) go(i, i > index ? 1 : -1); }}>
          <span className="entrance-index-fill" aria-hidden="true">
            <span
              data-running={i === index && running ? 'true' : undefined}
              style={{ animationDuration: `${SLIDE_MS}ms` }}
              onAnimationIteration={i === index ? () => go(index + 1, 1) : undefined}
            />
          </span>
          <span className="entrance-index-icon" aria-hidden="true"><LabelIcon slug={entry.slug} /></span>
          <span className="entrance-index-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <span className="entrance-index-name">{entry.name}</span>
        </button>)}
      </div>
      <div className="entrance-controls">
        {autoplay && <button type="button" className="entrance-control" onClick={() => setPaused(!isPaused)} aria-pressed={isPaused} aria-label={isPaused ? 'Play slides' : 'Pause slides'}>
          {isPaused
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>}
        </button>}
        <button type="button" className="entrance-control" onClick={() => step(-1)} aria-label="Previous slide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" className="entrance-control" onClick={() => step(1)} aria-label="Next slide">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>}

    {storyOpen !== null && <Suspense fallback={null}>
      <StoryViewer stories={stories} start={storyOpen} onClose={closeStory} onLabel={onStoryLabel} />
    </Suspense>}
  </section>;
}
