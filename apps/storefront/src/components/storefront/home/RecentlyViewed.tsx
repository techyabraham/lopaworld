'use client';

/**
 * Recently viewed pieces, kept in this browser only (localStorage, max 12). The product page
 * records a view with <TrackRecentlyViewed>; the rail shows the others, newest first. No prices
 * are stored, so nothing on the rail can go stale against Medusa.
 */
import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { LabelIcon } from '../hero/HeroIcons';
import { Rail } from './Rail';
import { SectionHead } from './SectionHead';

export type RecentItem = { handle: string; title: string; image: string | null; label: string | null };

const KEY = 'lopaworld-recently-viewed';
const MAX = 12;
const EVENT = 'lopaworld:recent';

function read(): string {
  try { return localStorage.getItem(KEY) ?? '[]'; } catch { return '[]'; }
}
function parse(raw: string): RecentItem[] {
  try {
    const list = JSON.parse(raw) as unknown;
    return Array.isArray(list) ? list.filter((item): item is RecentItem => Boolean(item && typeof item === 'object' && typeof (item as RecentItem).handle === 'string' && typeof (item as RecentItem).title === 'string')) : [];
  } catch { return []; }
}
function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => { window.removeEventListener(EVENT, onChange); window.removeEventListener('storage', onChange); };
}

export function rememberView(item: RecentItem, current = read()) {
  const next = [item, ...parse(current).filter((entry) => entry.handle !== item.handle)].slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
  window.dispatchEvent(new Event(EVENT));
  return next;
}

export function TrackRecentlyViewed({ item }: { item: RecentItem }) {
  useEffect(() => { rememberView(item); }, [item]);
  return null;
}

export function RecentlyViewed({ exclude, heading = 'Recently viewed' }: { exclude?: string; heading?: string }) {
  const raw = useSyncExternalStore(subscribe, read, () => '[]');
  const items = parse(raw).filter((item) => item.handle !== exclude);
  if (items.length < 2) return null;
  return <section className="home-section recent-section" aria-labelledby="recent-heading">
    <SectionHead id="recent-heading" eyebrow="Pick up where you left off" title={heading} />
    <Rail label={heading} className="recent-rail">
      {items.map((item) => <li key={item.handle} className="recent-card" data-label={item.label ?? 'lopaworld'}>
        <Link href={`/p/${item.handle}`} draggable={false}>
          <span className="recent-card-media">
            {item.image ? <img src={item.image} alt="" width="300" height="400" loading="lazy" decoding="async" draggable={false} /> : <span className="recent-card-art"><LabelIcon slug={item.label ?? 'lopaworld'} /></span>}
          </span>
          <span className="recent-card-title">{item.title}</span>
        </Link>
      </li>)}
    </Rail>
  </section>;
}
