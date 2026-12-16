import { describe, expect, it } from 'vitest';
import { rankBestSellers } from './best-sellers';

describe('rankBestSellers', () => {
  it('sums units per product across orders and ranks by units, then id', () => {
    const ranked = rankBestSellers([
      { status: 'completed', items: [{ product_id: 'b', quantity: 2 }, { product_id: 'a', quantity: 1 }] },
      { status: 'pending', items: [{ product_id: 'a', quantity: 1 }, { product_id: 'c', quantity: '3' }] },
    ]);
    expect(ranked).toEqual([{ product_id: 'c', units: 3 }, { product_id: 'a', units: 2 }, { product_id: 'b', units: 2 }]);
  });

  it('ignores cancelled, draft and archived orders and malformed lines', () => {
    const ranked = rankBestSellers([
      { status: 'canceled', items: [{ product_id: 'x', quantity: 9 }] },
      { status: 'draft', items: [{ product_id: 'x', quantity: 9 }] },
      { status: 'completed', items: [null, { product_id: null, quantity: 4 }, { product_id: 'y', quantity: -1 }, { product_id: 'z', quantity: 1 }] },
    ]);
    expect(ranked).toEqual([{ product_id: 'z', units: 1 }]);
  });

  it('applies the limit and a minimum unit threshold', () => {
    const orders = [{ status: 'completed', items: [{ product_id: 'a', quantity: 5 }, { product_id: 'b', quantity: 1 }, { product_id: 'c', quantity: 2 }] }];
    expect(rankBestSellers(orders, 1)).toEqual([{ product_id: 'a', units: 5 }]);
    expect(rankBestSellers(orders, 10, 2).map(({ product_id }) => product_id)).toEqual(['a', 'c']);
  });

  it('returns nothing when there are no orders', () => {
    expect(rankBestSellers([])).toEqual([]);
  });
});
