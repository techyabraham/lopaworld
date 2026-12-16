import Link from 'next/link';
import type { CSSProperties } from 'react';
import { LabelIcon } from '../hero/HeroIcons';
import type { HeroLabel, HeroProduct } from '../EntranceHero';
import { Rail } from './Rail';
import { SectionHead } from './SectionHead';

/**
 * "Shop by label": one tall, colourful card per Lopa label, in a swipeable rail. Each card carries
 * the label's palette, its icon, up to three real product photos and its CMS intro line.
 */
export function LabelRail({ labels, products, current, heading = 'Shop by label', id = 'labels' }: { labels: HeroLabel[]; products: HeroProduct[]; current?: string; heading?: string; id?: string }) {
  const shown = labels.filter((label) => label.slug !== current);
  if (!shown.length) return null;
  return <section className="home-section label-rail-section" aria-labelledby={`${id}-heading`}>
    <SectionHead id={`${id}-heading`} eyebrow="The labels" title={heading} />
    <Rail label={heading} className="label-rail">
      {shown.map((label, index) => {
        const photos = products.filter((product) => product.label === label.slug).slice(0, 3);
        const lead = photos.length ? photos : label.image ? [{ handle: label.slug, title: label.name, label: label.slug, image: label.image }] : [];
        return <li key={label.slug} className="label-card" data-label={label.slug} style={{ '--i': index } as CSSProperties}>
          <Link href={`/l/${label.slug}`} className="label-card-link" draggable={false}>
            <span className="label-card-bg" aria-hidden="true" />
            <span className="label-card-top">
              <span className="label-card-icon" aria-hidden="true"><LabelIcon slug={label.slug} /></span>
              <span className="label-card-num" aria-hidden="true">{String(labels.indexOf(label) + 1).padStart(2, '0')}</span>
            </span>
            <span className="label-card-photos" data-count={lead.length} aria-hidden="true">
              {lead.length
                ? lead.map((photo, i) => <img key={photo.handle} src={photo.image.src} alt="" width="300" height="400" loading="lazy" decoding="async" draggable={false} data-slot={i} />)
                : <span className="label-card-art"><LabelIcon slug={label.slug} /></span>}
            </span>
            <span className="label-card-text">
              <span className="label-card-name">{label.name}</span>
              {label.introSummary && <span className="lw-voice label-card-line">{label.introSummary}</span>}
              <span className="label-card-cta">Explore<span aria-hidden="true"> →</span></span>
            </span>
          </Link>
        </li>;
      })}
    </Rail>
  </section>;
}
