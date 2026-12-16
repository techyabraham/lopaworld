import Link from 'next/link';
import { ViewTransition, type CSSProperties } from 'react';
import { LABELS } from '@lopaworld/types';
import { productLabel, productPrice, type StoreProduct } from '../../lib/store';
import { productBadge } from '../../lib/product-badges';
import { productColours, tileColourSummary } from '../../lib/product-colours';

const labelNames = new Map<string, string>(LABELS.map(({ slug, name }) => [slug, name]));

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  if (!products.length) return <p className="empty-inline">No published pieces match these choices yet.</p>;
  return <ul className="product-grid">{products.map((product, index) => <ProductTile key={product.id} product={product} index={index} />)}</ul>;
}

function imageAlt(product: StoreProduct, index: number) {
  const image = product.images?.[index];
  const altTexts = product.metadata?.image_alt_texts;
  if (typeof image?.metadata?.alt === 'string') return image.metadata.alt;
  return Array.isArray(altTexts) && typeof altTexts[index] === 'string' ? altTexts[index] : '';
}

/** Shared-element name: the tile image morphs into the PDP's first gallery image on navigation. */
export const productImageTransition = (handle: string) => `product-image-${handle}`;

/** `morph` (default true) names the image for the tile→PDP morph; pass false when the product already appears on the page. */
export function ProductTile({ product, as: Tag = 'li', index, morph = true }: { product: StoreProduct; as?: 'li' | 'div'; index?: number; morph?: boolean }) {
  const label = productLabel(product);
  const [first, second] = product.images ?? [];
  const amount = productPrice(product);
  const currency = product.variants?.find(({ calculated_price }) => calculated_price?.currency_code)?.calculated_price?.currency_code ?? 'NGN';
  const badge = productBadge(product);
  const colours = tileColourSummary(productColours(product));
  // The first rows rise in on load (staggered); the rest reveal as they scroll into view.
  const reveal = index === undefined ? undefined : index < 8 ? 'load' : 'scroll';
  const style = index === undefined ? undefined : { '--i': Math.min(index, 7) } as CSSProperties;
  return <Tag className="product-tile" data-label={label ?? undefined} data-reveal={reveal} style={style}>
    <Link href={`/p/${product.handle}`} className="product-tile-link">
      {/* Raw <img> until Phase 1.3 adds images.remotePatterns for the media host and switches to next/image. */}
      <span className="product-tile-media">
        {first?.url ? (() => {
          const image = <img className="product-tile-main" src={first.url} alt={imageAlt(product, 0)} width="600" height="800" loading={index !== undefined && index < 4 ? 'eager' : 'lazy'} decoding="async" />;
          // Named only inside grids, where each product appears once; a repeated name would cancel the morph.
          return index === undefined || !morph ? image : <ViewTransition name={productImageTransition(product.handle)} share="morph" default="none">{image}</ViewTransition>;
        })() : <span className="product-tile-blank" aria-hidden="true" />}
        {second?.url && <img className="product-tile-alt" src={second.url} alt="" width="600" height="800" loading="lazy" decoding="async" />}
        {badge && <span className="lw-badge product-tile-badge" data-variant={badge.variant}>{badge.label}</span>}
      </span>
      <span className="product-tile-meta">
        <span className="product-tile-text">
          {label && <span className="product-label lw-eyebrow">{labelNames.get(label) ?? label}</span>}
          <span className="product-title">{product.title}</span>
        </span>
        {amount !== null && <span className="product-price">{new Intl.NumberFormat('en-NG', { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(amount)}</span>}
      </span>
      {colours && ('text' in colours
        ? <span className="product-tile-colours">{colours.text}</span>
        : <span className="product-tile-colours" aria-label={`${colours.swatches.length + colours.more} colours`}>{colours.swatches.map(({ name, hex }) => <span key={name} className="product-tile-swatch" style={{ backgroundColor: hex ?? undefined }} />)}{colours.more > 0 && <span>+{colours.more}</span>}</span>)}
    </Link>
  </Tag>;
}
