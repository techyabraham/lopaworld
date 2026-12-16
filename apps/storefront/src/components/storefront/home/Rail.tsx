'use client';

/**
 * A horizontal, scroll-snapping rail with previous/next buttons, a progress bar and mouse drag.
 * Touch and trackpad use native scrolling; the buttons are hidden from phones, where swiping is
 * the gesture. Items are server-rendered children (an <li> each), so the rail works without JS.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

export function Rail({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false, progress: 0 });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const measure = useCallback(() => {
    const element = track.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    const left = Math.abs(element.scrollLeft);
    setEdges({ start: left <= 2, end: left >= max - 2, progress: max > 0 ? left / max : 1 });
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    measure();
    element.addEventListener('scroll', measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => { element.removeEventListener('scroll', measure); observer.disconnect(); };
  }, [measure]);

  const step = (direction: 1 | -1) => {
    const element = track.current;
    if (!element) return;
    const item = element.querySelector<HTMLElement>(':scope > li');
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 16;
    const amount = item ? (item.offsetWidth + gap) * Math.max(1, Math.floor(element.clientWidth / (item.offsetWidth + gap))) : element.clientWidth * 0.8;
    element.scrollBy({ left: amount * direction, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return <div className={`rail ${className}`} data-start={edges.start || undefined} data-end={edges.end || undefined}>
    <ul
      ref={track}
      className="rail-track"
      aria-label={label}
      onPointerDown={(event) => {
        if (event.pointerType !== 'mouse' || !track.current) return;
        drag.current = { x: event.clientX, left: track.current.scrollLeft, moved: false };
      }}
      onPointerMove={(event) => {
        const state = drag.current;
        if (!state || !track.current) return;
        const dx = event.clientX - state.x;
        if (Math.abs(dx) > 6) { state.moved = true; track.current.dataset.dragging = 'true'; }
        if (state.moved) track.current.scrollLeft = state.left - dx;
      }}
      onPointerUp={() => { if (track.current) delete track.current.dataset.dragging; window.setTimeout(() => { drag.current = null; }, 0); }}
      onPointerLeave={() => { if (track.current) delete track.current.dataset.dragging; drag.current = null; }}
      onClickCapture={(event) => { if (drag.current?.moved) { event.preventDefault(); event.stopPropagation(); } }}
    >
      {children}
    </ul>
    <div className="rail-controls">
      <span className="rail-progress" aria-hidden="true"><span style={{ transform: `scaleX(${Math.max(edges.progress, 0.04)})` }} /></span>
      <button type="button" className="rail-button" onClick={() => step(-1)} disabled={edges.start} aria-label={`Scroll ${label} back`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <button type="button" className="rail-button" onClick={() => step(1)} disabled={edges.end} aria-label={`Scroll ${label} forward`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
    </div>
  </div>;
}
