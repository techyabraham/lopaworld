import Link from 'next/link';
import { LABELS } from '@lopaworld/types';
import { productLabel, type StoreProduct } from '../../../lib/store';
import { ProductTile } from '../ProductGrid';
import { SectionHead } from './SectionHead';
import { TabsShell } from './TabsShell';

export type ProductTabSource = { id: string; label: string; products: StoreProduct[]; viewAll?: string | null };

const PER_TAB = 8;
const MIN_PER_TAB = 2;
const labelOrder = LABELS.filter(({ slug }) => slug !== 'lopaworld');

/**
 * "New in / Best sellers / Featured / Made to order" product tabs. Every tab is backed by real
 * Medusa data and hides when it has too few pieces; when fewer than two curated tabs remain, the
 * labels present in the newest pieces fill in as tabs so the section still reads as a choice.
 */
export function ProductTabs({ sources, newest, id = 'edit' }: { sources: ProductTabSource[]; newest: StoreProduct[]; id?: string }) {
  const tabs = sources.filter(({ products }) => products.length >= MIN_PER_TAB);
  if (tabs.length < 2) {
    for (const { slug, name } of labelOrder) {
      const pieces = newest.filter((product) => productLabel(product) === slug);
      if (pieces.length >= MIN_PER_TAB) tabs.push({ id: slug, label: name.replace(/^Lopa\s+/i, ''), products: pieces, viewAll: `/l/${slug}` });
    }
  }
  if (!tabs.length) return null;
  // A piece can sit in several tabs; only its first appearance carries the tile→PDP morph name.
  const named = new Set<string>();
  const morphs = tabs.map((tab) => tab.products.slice(0, PER_TAB).map((product) => (named.has(product.handle) ? false : (named.add(product.handle), true))));
  return <section id={id} className="home-section product-tabs-section" aria-labelledby={`${id}-heading`}>
    <SectionHead id={`${id}-heading`} eyebrow="The edit" title="Pieces" voice="to walk in with" />
    <TabsShell
      name={id}
      tabs={tabs.map(({ id: tabId, label, products }) => ({ id: tabId, label, count: Math.min(products.length, PER_TAB) }))}
      panels={tabs.map((tab, tabIndex) => <div key={tab.id}>
        <ul className="product-grid tabs-grid">{tab.products.slice(0, PER_TAB).map((product, index) => <ProductTile key={product.id} product={product} index={index} morph={morphs[tabIndex][index]} />)}</ul>
        {tab.viewAll && <p className="tabs-view-all"><Link className="lw-button" data-variant="secondary" href={tab.viewAll}>View all {tab.label.toLowerCase()}</Link></p>}
      </div>)}
    />
  </section>;
}
