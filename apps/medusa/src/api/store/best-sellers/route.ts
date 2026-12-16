import { MedusaRequest, MedusaResponse } from '@medusajs/framework/http';
import { ContainerRegistrationKeys } from '@medusajs/framework/utils';
import { rankBestSellers, type SoldOrder } from '../../../utils/best-sellers';

const WINDOW_DAYS = 120;
const MAX_ORDERS = 1000;

/**
 * GET /store/best-sellers?limit=12 → { products: [{ product_id, units }] }
 * Ranked from real orders placed in the last 120 days. Empty until the shop has sales, so the
 * storefront hides its "Best sellers" tab rather than showing a made-up ranking.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 48);
  const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
  const { data } = await query.graph({
    entity: 'order',
    fields: ['status', 'items.product_id', 'items.quantity'],
    filters: { created_at: { $gte: since } },
    pagination: { take: MAX_ORDERS, order: { created_at: 'DESC' } },
  });
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  res.json({ products: rankBestSellers(data as SoldOrder[], limit) });
}
