'use client';

/**
 * Full-screen, Instagram-style story viewer for the mobile Entrance hero. Loaded lazily on the
 * first ring tap. A native <dialog> gives focus containment, Escape-to-close and the top layer.
 * Controls: tap right/left (or arrow keys) for next/previous, press and hold to pause, swipe down
 * to close, plus an explicit pause button (WCAG 2.2.2). Slides advance every 5s; with reduced
 * motion the viewer opens paused (Play starts the timer) and the Ken Burns drift is off.
 */
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { LabelIcon } from './HeroIcons';
import { markSeen, type Story, type StorySlide } from './stories';

const SLIDE_MS = 5000;

export default function StoryViewer({ stories, start, onClose, onLabel }: { stories: Story[]; start: number; onClose: (lastStory: Story) => void; onLabel?: (slug: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [storyIndex, setStoryIndex] = useState(start);
  const [slideIndex, setSlideIndex] = useState(0);
  const [held, setHeld] = useState(false);
  // Reduced motion: start paused; the visitor can press Play to auto-advance.
  const [paused, setPaused] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const gesture = useRef<{ x: number; y: number; t: number; timer: number } | null>(null);
  const story = stories[storyIndex];
  const slide = story?.slides[slideIndex];

  const close = useCallback(() => {
    dialog.current?.close();
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    document.documentElement.style.setProperty('overflow', 'hidden');
    return () => { document.documentElement.style.removeProperty('overflow'); };
  }, []);

  useEffect(() => { if (story) { markSeen(story.id); onLabel?.(story.slug); } }, [story, onLabel]);

  const next = useCallback(() => {
    if (!story) return;
    if (slideIndex < story.slides.length - 1) setSlideIndex(slideIndex + 1);
    else if (storyIndex < stories.length - 1) { setStoryIndex(storyIndex + 1); setSlideIndex(0); }
    else close();
  }, [story, slideIndex, storyIndex, stories.length, close]);

  const previous = useCallback(() => {
    if (slideIndex > 0) setSlideIndex(slideIndex - 1);
    else if (storyIndex > 0) { const prior = stories[storyIndex - 1]; setStoryIndex(storyIndex - 1); setSlideIndex(prior.slides.length - 1); }
    else setSlideIndex(0);
  }, [slideIndex, storyIndex, stories]);

  const jumpTo = useCallback((slug: string) => {
    const index = stories.findIndex((entry) => entry.slug === slug && entry.id !== 'welcome');
    if (index >= 0) { setStoryIndex(index); setSlideIndex(0); dialog.current?.focus(); }
  }, [stories]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') { event.preventDefault(); next(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); previous(); }
      if (event.key === ' ' && (event.target as HTMLElement)?.tagName !== 'BUTTON' && (event.target as HTMLElement)?.tagName !== 'A') { event.preventDefault(); setPaused((value) => !value); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, previous]);

  const running = !held && !paused;

  const onPointerDown = (event: ReactPointerEvent) => {
    if ((event.target as HTMLElement).closest('a, button')) return;
    gesture.current = { x: event.clientX, y: event.clientY, t: performance.now(), timer: window.setTimeout(() => setHeld(true), 180) };
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    const start = gesture.current;
    gesture.current = null;
    if (!start) return;
    window.clearTimeout(start.timer);
    const dy = event.clientY - start.y;
    const dx = event.clientX - start.x;
    const wasHold = performance.now() - start.t > 180;
    setHeld(false);
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { close(); return; }
    if (Math.abs(dx) > 60) { if (dx < 0) next(); else previous(); return; }
    if (wasHold) return;
    const box = event.currentTarget.getBoundingClientRect();
    if (event.clientX - box.left < box.width * 0.3) previous(); else next();
  };

  if (!story || !slide) return null;
  return <dialog ref={dialog} tabIndex={-1} className="story-viewer" data-label={story.slug} aria-label={`${story.name} story`} onClose={() => onClose(story)}>
    <div className="story-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { if (gesture.current) window.clearTimeout(gesture.current.timer); gesture.current = null; setHeld(false); }}>
      <div className="story-progress" aria-hidden="true">
        {story.slides.map((_, index) => <span key={index} className="story-progress-seg">
          <span
            key={`${story.id}-${slideIndex}-${index}`}
            className="story-progress-fill"
            data-state={index < slideIndex ? 'done' : index === slideIndex ? 'active' : 'todo'}
            style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: running ? 'running' : 'paused' } as CSSProperties}
            onAnimationEnd={index === slideIndex ? next : undefined}
          />
        </span>)}
      </div>
      <header className="story-head">
        <span className="story-avatar"><LabelIcon slug={story.slug} /></span>
        <strong>{story.name}</strong>
        <span className="story-head-actions">
          <button type="button" className="story-icon-button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Play story' : 'Pause story'} aria-pressed={paused}>
            {paused ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></svg>}
          </button>
          <button type="button" className="story-icon-button" onClick={close} aria-label="Close story">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
          </button>
        </span>
      </header>
      <div className="story-slide" key={`${story.id}-${slideIndex}`} data-kind={slide.kind} aria-live="polite">
        <SlideBody slide={slide} story={story} stories={stories} onJump={jumpTo} />
      </div>
      <div className="story-nav">
        <button type="button" className="story-nav-button" onClick={previous} aria-label="Previous slide" />
        <button type="button" className="story-nav-button" onClick={next} aria-label="Next slide" />
      </div>
      {story.href ? <div className="story-foot"><Link href={story.href} className="story-cta" onClick={close}>Shop {story.name}</Link></div> : null}
    </div>
  </dialog>;
}

function SlideBody({ slide, story, stories, onJump }: { slide: StorySlide; story: Story; stories: Story[]; onJump: (slug: string) => void }) {
  const labels = stories.filter((entry) => entry.id !== 'welcome');
  switch (slide.kind) {
    case 'welcome':
      return <div className="story-welcome">
        <div className="story-orbit" aria-hidden="true">
          {labels.map((entry, index) => <span key={entry.slug} className="story-orbit-icon" data-label={entry.slug} style={{ '--n': labels.length, '--i': index } as CSSProperties}><LabelIcon slug={entry.slug} /></span>)}
          <span className="story-orbit-core"><LabelIcon slug="lopaworld" /></span>
        </div>
        <p className="story-welcome-kicker">Welcome to</p>
        <p className="story-welcome-word lw-display">Lopaworld</p>
      </div>;
    case 'labels':
      return <div className="story-labels">
        <p className="story-labels-title lw-display">{labels.length} labels. <span className="lw-voice">One house.</span></p>
        <ul>
          {labels.map((entry) => <li key={entry.slug} data-label={entry.slug}>
            <button type="button" onClick={() => onJump(entry.slug)}>
              <span className="story-labels-icon"><LabelIcon slug={entry.slug} /></span>
              <span>{entry.name}</span>
            </button>
          </li>)}
        </ul>
      </div>;
    case 'intro':
      return <div className="story-intro">
        {slide.image ? <img className="story-photo" src={slide.image.src} alt={slide.image.alt} /> : null}
        <span className="story-sticker story-sticker-big"><LabelIcon slug={story.slug} /></span>
        <p className="story-intro-name lw-display">{story.name}</p>
        {slide.text ? <p className="story-intro-text">{slide.text}</p> : null}
      </div>;
    case 'piece':
      return <figure className="story-piece">
        <img className="story-photo" src={slide.image.src} alt={slide.image.alt} />
        <span className="story-sticker"><LabelIcon slug={story.slug} /></span>
        <figcaption>
          <Link href={slide.href} className="story-piece-link">{slide.title}</Link>
        </figcaption>
      </figure>;
  }
}
