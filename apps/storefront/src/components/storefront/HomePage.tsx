import { Fragment, Suspense } from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { LABELS } from '@lopaworld/types';
import { findHomepageLayoutSafely, findPublishedRecordsSafely, findServicePromisesSafely, type CMSRecord } from '../../lib/cms';
import { listBestSellersSafely, listStoreProductsSafely, productLabel, productsForCollectionHandle, productsForCollectionHandleSafely, type StoreProduct } from '../../lib/store';
import { ProductTile } from './ProductGrid';
import { EntranceHero, type HeroImage, type HeroLabel, type HeroProduct } from './EntranceHero';
import { record, safeHref, text } from './content';
import { LabelRail } from './home/LabelRail';
import { ProductTabs, type ProductTabSource } from './home/ProductTabs';
import { pickSpotlight, ProductSpotlight } from './home/ProductSpotlight';
import { Testimonials, toTestimonials, type Testimonial } from './home/Testimonials';
import { RecentlyViewed } from './home/RecentlyViewed';
import { ServiceStrip } from './home/ServiceStrip';
import { resolvePromises, type ServicePromise } from '../../lib/service-promises';

// The house slug stays out of the label index and drop chips pending gate D11.
const LABEL_ORDER = LABELS.filter(({ slug }) => slug !== 'lopaworld');
const TONE_CYCLE = LABEL_ORDER.map(({ slug }) => slug);

function mediaImage(value: unknown, alt?: unknown): HeroImage | null {
  const media = record(value);
  const src = text(media?.url);
  if (!src) return null;
  return { src, alt: text(alt) ?? text(media?.alt) ?? '', width: typeof media?.width === 'number' ? media.width : undefined, height: typeof media?.height === 'number' ? media.height : undefined };
}

/** Label data for the hero index: name, slug, introSummary and image URL only (kept small for the client island). */
export function heroLabels(source: CMSRecord[]): HeroLabel[] {
  return LABEL_ORDER.map(({ slug, name }) => {
    const label = source.find((entry) => entry.slug === slug);
    return { slug, name: text(label?.name) ?? name, introSummary: text(label?.introSummary), image: mediaImage(label?.heroMedia) };
  });
}

/** Collage and story pieces: real Medusa products with a label and an image; titles and images only, never prices. */
export function heroProducts(products: StoreProduct[]): HeroProduct[] {
  return products.flatMap((product) => {
    const label = productLabel(product);
    const src = product.thumbnail ?? product.images?.[0]?.url;
    return label && src ? [{ handle: product.handle, title: product.title, label, image: { src, alt: product.title } }] : [];
  });
}

const HERO_PRODUCT_LIMIT = 40;

/** Curated Medusa collections the body reads when they exist; each section hides without them. */
export const FEATURED_COLLECTION = 'featured';
export const SPOTLIGHT_COLLECTION = 'spotlight';

type Body = { labels: HeroLabel[]; products: HeroProduct[]; tabs: ProductTabSource[]; newest: StoreProduct[]; spotlight: StoreProduct | null; testimonials: Testimonial[]; promises: ServicePromise[] };

function tabSources(newest: StoreProduct[], bestSellers: StoreProduct[], featured: StoreProduct[]): ProductTabSource[] {
  return [
    { id: 'new', label: 'New in', products: newest, viewAll: '/new-in' },
    { id: 'best', label: 'Best sellers', products: bestSellers, viewAll: null },
    { id: 'featured', label: 'Featured', products: featured, viewAll: `/shop?collection=${FEATURED_COLLECTION}` },
    { id: 'made-to-order', label: 'Made to order', products: newest.filter((product) => product.metadata?.made_to_order === true), viewAll: null },
  ];
}

/** The commerce body under the hero: labels rail, product tabs, spotlight, testimonials, recently viewed. */
// Each section sits in its own Suspense boundary so React hydrates them as separate, short tasks
// (selective hydration) instead of one long task after the hero; this keeps home TBT in budget.
function BodyTop({ body }: { body: Body }) {
  return <>
    <Suspense fallback={null}><LabelRail labels={body.labels} products={body.products} /></Suspense>
    <Suspense fallback={null}><ProductTabs sources={body.tabs} newest={body.newest} /></Suspense>
  </>;
}
function BodyBottom({ body }: { body: Body }) {
  return <>
    <Suspense fallback={null}><ProductSpotlight product={body.spotlight} /></Suspense>
    <Testimonials items={body.testimonials} />
    <ServiceStrip items={body.promises} />
    <Suspense fallback={null}><RecentlyViewed /></Suspense>
  </>;
}

export async function HomePage() {
  const [layoutResult, labelResult, requestHeaders, catalogue, bestSellers, featured, spotlightPicks, testimonialResult, promiseResult] = await Promise.all([
    findHomepageLayoutSafely(),
    findPublishedRecordsSafely('labels'),
    headers(),
    listStoreProductsSafely({ limit: HERO_PRODUCT_LIMIT, order: '-created_at' }),
    listBestSellersSafely(8),
    productsForCollectionHandleSafely(FEATURED_COLLECTION, 12),
    productsForCollectionHandleSafely(SPOTLIGHT_COLLECTION, 4),
    findPublishedRecordsSafely('testimonials', {}, 24),
    findServicePromisesSafely(),
  ]);
  const products = heroProducts(catalogue.products);
  const blocks = layoutResult.layout?.layout ?? [];
  const saveData = requestHeaders.get('save-data') === 'on';
  const published = labelResult.records;
  const entranceBlock = blocks.find((block) => block.blockType === 'labelEntrances');
  const blockLabels = Array.isArray(entranceBlock?.labels) ? entranceBlock.labels.map(record).filter((value): value is CMSRecord => Boolean(value?.slug)) : [];
  const labels = heroLabels(blockLabels.length ? blockLabels : published);
  const newest = catalogue.products;
  const body: Body = {
    labels, products, newest,
    tabs: tabSources(newest.slice(0, 12), bestSellers, featured),
    spotlight: pickSpotlight(spotlightPicks, newest),
    promises: resolvePromises(promiseResult),
    testimonials: toTestimonials([...testimonialResult.records].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))),
  };

  if (!blocks.length) {
    return <main className="home-page" data-page="home">
      {/* Own Suspense boundary: the hero hydrates as its own task, apart from the sections below. */}
      <Suspense fallback={null}><EntranceHero headline="Lopaworld" supportingCopy={null} image={null} secondaryCta={newest.length ? { href: '#edit', label: 'Shop the edit' } : null} labels={labels} products={products} saveData={saveData} /></Suspense>
      <BodyTop body={body} />
      <BodyBottom body={body} />
    </main>;
  }

  // CMS order wins. The labels rail and the product tabs follow the hero unless the layout places
  // them itself (labelEntrances / newArrivals blocks); spotlight, testimonials and recently viewed close.
  const placesTop = blocks.some((block) => block.blockType === 'labelEntrances' || block.blockType === 'newArrivals');
  const heroIndex = blocks.findIndex((block) => block.blockType === 'campaignHero');
  return <main className="home-page" data-page="home">
    {!placesTop && heroIndex < 0 && <BodyTop body={body} />}
    {blocks.map((block, index) => <Fragment key={text(block.id) ?? `${text(block.blockType) ?? 'block'}-${index}`}>
      <HomeBlock block={block} index={index} body={body} saveData={saveData} />
      {!placesTop && index === heroIndex && <BodyTop body={body} />}
    </Fragment>)}
    <BodyBottom body={body} />
  </main>;
}


async function HomeBlock({ block, index, body, saveData }: { block: Record<string, unknown>; index: number; body: Body; saveData: boolean }) {
  const { labels, products } = body;
  const type = text(block.blockType);
  if (type === 'campaignHero') {
    const campaign = record(block.campaign);
    const image = mediaImage(block.image, block.imageAlt) ?? mediaImage(campaign?.heroMedia, campaign?.heroAlt);
    const href = safeHref(block.ctaUrl);
    const label = text(block.ctaLabel);
    return <Suspense fallback={null}><EntranceHero headline={text(block.headline) ?? 'Lopaworld'} supportingCopy={text(block.supportingCopy)} image={image} secondaryCta={href && label ? { href, label } : null} labels={labels} products={products} saveData={saveData} /></Suspense>;
  }
  if (type === 'labelEntrances') return <LabelRail labels={labels} products={products} heading={text(block.heading) ?? undefined} />;
  if (type === 'featuredCollection') {
    const handle = text(block.medusaCollectionHandle);
    let products: StoreProduct[] = [];
    if (handle) {
      try { products = (await productsForCollectionHandle(handle, 12)).products; } catch { /* The section hides when commerce is unavailable. */ }
    }
    return <DropSection id={index === 0 ? 'drop' : `drop-${index}`} heading={text(block.heading)} products={products} viewAll={handle ? `/shop?collection=${encodeURIComponent(handle)}` : null} />;
  }
  if (type === 'newArrivals') return <ProductTabs sources={body.tabs} newest={body.newest} />;
  if (type === 'occasionLinks') return <OccasionTiles heading={text(block.heading)} links={Array.isArray(block.links) ? block.links : []} />;
  if (type === 'storyFeature') return <JournalCard heading={text(block.heading)} story={record(block.story)} />;
  // Newsletter sign-up waits for gate D8: no placeholder copy for customers.
  return null;
}

function SplitHeading({ heading, className = '' }: { heading: string; className?: string }) {
  // "Where are you walking in?" -> the last two words become the voice line.
  const words = heading.trim().split(/\s+/);
  if (heading.trim().endsWith('?') && words.length >= 3) {
    return <h2 className={`lw-display section-display ${className}`}>{words.slice(0, -2).join(' ')} <span className="lw-voice section-voice">{words.slice(-2).join(' ')}</span></h2>;
  }
  return <h2 className={`lw-display section-display ${className}`}>{heading}</h2>;
}

export function DropSection({ id, heading, products, viewAll }: { id: string; heading: string | null; products: StoreProduct[]; viewAll: string | null }) {
  if (!products.length) return null;
  const present = LABEL_ORDER.filter(({ slug }) => products.some((product) => productLabel(product) === slug));
  return <section id={id} className="drop-section" aria-labelledby={`${id}-heading`}>
    <div className="drop-header">
      <h2 id={`${id}-heading`} className="lw-display section-display">{heading ?? 'New in'}</h2>
      {present.length > 1 && <fieldset className="drop-chips">
        <legend className="visually-hidden">Filter by label</legend>
        <label className="lw-chip"><input className="visually-hidden" type="radio" name={`${id}-label`} value="all" defaultChecked />All</label>
        {present.map(({ slug, name }) => <label key={slug} className="lw-chip"><input className="visually-hidden" type="radio" name={`${id}-label`} value={slug} />{name.replace(/^Lopa\s+/, '')}</label>)}
      </fieldset>}
    </div>
    <ul className="product-grid drop-grid">{products.map((product, index) => <ProductTile key={product.id} product={product} index={index} />)}</ul>
    {viewAll && <p className="drop-view-all"><Link className="lw-button" data-variant="secondary" href={viewAll}>View all</Link></p>}
  </section>;
}

export function OccasionTiles({ heading, links }: { heading: string | null; links: unknown[] }) {
  const items = links.map(record).map((item) => ({ label: text(item?.label), href: safeHref(item?.url) })).filter((item): item is { label: string; href: string } => Boolean(item.label && item.href));
  if (!items.length) return null;
  return <section id="occasions" className="occasions-section" aria-label={heading ?? 'Occasions'}>
    {heading && <SplitHeading heading={heading} />}
    <ul className="occasion-tiles">{items.map((item, i) => <li key={`${item.label}-${i}`}><Link className="occasion-tile" href={item.href} data-label={TONE_CYCLE[i % TONE_CYCLE.length]}><span className="occasion-tile-name">{item.label}</span></Link></li>)}</ul>
  </section>;
}

function JournalCard({ heading, story }: { heading: string | null; story: Record<string, unknown> | null }) {
  const title = text(story?.title);
  const slug = text(story?.slug);
  if (!title || !slug) return null;
  const labels = Array.isArray(story?.labels) ? story.labels.map(record) : [];
  const eyebrow = text(labels[0]?.name);
  const image = mediaImage(story?.heroMedia, story?.heroAlt);
  return <section className="journal-section" aria-labelledby="journal-heading">
    <h2 id="journal-heading" className="lw-display section-display">{heading ?? 'Journal'}</h2>
    <Link className="journal-card" href={`/stories/${slug}`}>
      {image && <img className="journal-card-image" src={image.src} alt={image.alt} width={image.width ?? 1200} height={image.height ?? 900} loading="lazy" decoding="async" />}
      {eyebrow && <span className="lw-eyebrow journal-card-eyebrow">{eyebrow}</span>}
      <span className="journal-card-title">{title}</span>
    </Link>
  </section>;
}
