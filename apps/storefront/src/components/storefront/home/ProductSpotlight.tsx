import Link from 'next/link';
import { LABELS } from '@lopaworld/types';
import { productLabel, type StoreProduct } from '../../../lib/store';
import { ProductPurchasePanel } from '../ProductPurchasePanel';
import { LabelIcon } from '../hero/HeroIcons';
import { SectionHead } from './SectionHead';
export { pickSpotlight } from './home-data';

const labelNames = new Map<string, string>(LABELS.map(({ slug, name }) => [slug, name]));

/**
 * "In the spotlight": one piece, big, with its photos and the real purchase panel (options,
 * price from Medusa, add to bag, save), like a theme's featured-product section.
 */
export function ProductSpotlight({ product }: { product: StoreProduct | null }) {
  if (!product) return null;
  const label = productLabel(product);
  const images = (product.images ?? []).slice(0, 3);
  const description = product.description?.trim();
  return <section className="home-section spotlight-section" data-label={label ?? 'lopaworld'} aria-labelledby="spotlight-heading">
    <div className="spotlight-bg" aria-hidden="true" />
    <SectionHead id="spotlight-heading" eyebrow="In the spotlight" title={product.title} link={{ href: `/p/${product.handle}`, label: 'Full details' }} />
    <div className="spotlight-layout">
      <div className="spotlight-media" data-count={images.length} data-reveal-section>
        {images.map((image, index) => <Link key={image.url} href={`/p/${product.handle}`} className="spotlight-photo" data-slot={index} tabIndex={index === 0 ? 0 : -1} aria-label={index === 0 ? `View ${product.title}` : undefined} aria-hidden={index === 0 ? undefined : true}>
          <img src={image.url} alt="" width="900" height="1200" loading="lazy" decoding="async" />
        </Link>)}
        {label && <span className="spotlight-sticker" aria-hidden="true"><LabelIcon slug={label} /></span>}
      </div>
      <div className="spotlight-info" data-reveal-section>
        {label && <Link className="lw-eyebrow spotlight-label" href={`/l/${label}`}>{labelNames.get(label) ?? label}</Link>}
        {description && <p className="spotlight-description">{description.length > 260 ? `${description.slice(0, 257).trimEnd()}…` : description}</p>}
        <ProductPurchasePanel product={product} saveItem={{ id: product.id, handle: product.handle, title: product.title, image: images[0]?.url }} sticky={false} />
      </div>
    </div>
  </section>;
}
