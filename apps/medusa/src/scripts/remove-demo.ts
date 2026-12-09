/**
 * Removes everything the demo seed created and nothing else: products, categories and the
 * collection whose metadata.demo is true. Region, stock location, delivery option and publishable
 * key are left in place because a real catalogue needs them too.
 *
 *   pnpm --filter @lopaworld/medusa seed:demo:remove
 */
import type { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys } from '@medusajs/framework/utils';
import { deleteCollectionsWorkflow, deleteProductCategoriesWorkflow, deleteProductsWorkflow } from '@medusajs/medusa/core-flows';

type Query = { graph: (input: { entity: string; fields: string[] }) => Promise<{ data: any[] }> };
const isDemo = (record: { metadata?: Record<string, unknown> | null }) => record.metadata?.demo === true;

export default async function removeDemoData({ container }: ExecArgs): Promise<void> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as { info: (message: string) => void };
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as Query;

  const { data: products } = await query.graph({ entity: 'product', fields: ['id', 'metadata'] });
  const productIds = products.filter(isDemo).map(({ id }) => id);
  if (productIds.length) await deleteProductsWorkflow(container).run({ input: { ids: productIds } });

  const { data: categories } = await query.graph({ entity: 'product_category', fields: ['id', 'metadata', 'products.id'] });
  const categoryIds = categories.filter((category) => isDemo(category) && !(category.products ?? []).length).map(({ id }) => id);
  if (categoryIds.length) await deleteProductCategoriesWorkflow(container).run({ input: categoryIds });

  const { data: collections } = await query.graph({ entity: 'product_collection', fields: ['id', 'metadata', 'products.id'] });
  const collectionIds = collections.filter((collection) => isDemo(collection) && !(collection.products ?? []).length).map(({ id }) => id);
  if (collectionIds.length) await deleteCollectionsWorkflow(container).run({ input: { ids: collectionIds } });

  logger.info(`Removed ${productIds.length} demo products, ${categoryIds.length} demo categories and ${collectionIds.length} demo collections.`);
}
