/**
 * Best sellers, ranked from real orders: units sold per product across non-cancelled orders.
 * Only product ids and unit counts leave this module; never customers, emails or amounts.
 */
export type SoldLine = { product_id?: string | null; quantity?: number | string | null };
export type SoldOrder = { status?: string | null; items?: Array<SoldLine | null> | null };

const EXCLUDED = new Set(['canceled', 'draft', 'archived']);

export function rankBestSellers(orders: SoldOrder[], limit = 12, minimumUnits = 1): Array<{ product_id: string; units: number }> {
  const units = new Map<string, number>();
  for (const order of orders) {
    if (!order || EXCLUDED.has(order.status ?? '')) continue;
    for (const line of order.items ?? []) {
      const id = line?.product_id;
      const quantity = Number(line?.quantity ?? 0);
      if (!id || !Number.isFinite(quantity) || quantity <= 0) continue;
      units.set(id, (units.get(id) ?? 0) + quantity);
    }
  }
  return [...units.entries()]
    .filter(([, count]) => count >= minimumUnits)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, Math.max(0, limit))
    .map(([product_id, count]) => ({ product_id, units: count }));
}
