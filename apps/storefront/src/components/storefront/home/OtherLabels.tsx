import { findPublishedRecordsSafely } from '../../../lib/cms';
import { listStoreProductsSafely } from '../../../lib/store';
import { heroLabels, heroProducts } from '../HomePage';
import { LabelRail } from './LabelRail';

/** "Explore other labels" for label and product pages: the label rail without the current label. */
export async function OtherLabels({ current }: { current?: string | null }) {
  const [labelResult, catalogue] = await Promise.all([
    findPublishedRecordsSafely('labels'),
    listStoreProductsSafely({ limit: 40, order: '-created_at' }),
  ]);
  return <LabelRail id="other-labels" heading="Explore other labels" labels={heroLabels(labelResult.records)} products={heroProducts(catalogue.products)} current={current ?? undefined} />;
}
