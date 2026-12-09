/**
 * Demo catalogue seed. Idempotent: it fills in only what is missing (store currency, sales channel,
 * NGN region, stock location, demo delivery option, publishable key, categories, collection and the
 * products in ./demo-catalogue.ts) and never edits or deletes an existing record. Run it twice and
 * the second run changes nothing.
 *
 *   pnpm --filter @lopaworld/medusa seed:demo
 *
 * Product images are served by the storefront at /media/catalogue/*. Their absolute URLs use
 * DEMO_IMAGE_BASE_URL, else the first STORE_CORS origin, else http://localhost:3000.
 *
 * In production it refuses to run unless LOPAWORLD_DEMO_SEED=yes, because demo prices and stock
 * are placeholders. Remove everything it created with `seed:demo:remove`.
 */
import type { ExecArgs } from '@medusajs/framework/types';
import { ContainerRegistrationKeys, Modules, ProductStatus } from '@medusajs/framework/utils';
import {
  batchLinkProductsToCollectionWorkflow,
  createApiKeysWorkflow,
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  createShippingOptionsWorkflow,
  createShippingProfilesWorkflow,
  createStockLocationsWorkflow,
  createTaxRegionsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateStoresWorkflow,
} from '@medusajs/medusa/core-flows';
import { DEMO_CATEGORIES, DEMO_COLLECTION, DEMO_PRODUCTS, MADE_TO_MEASURE, type DemoProduct } from './demo-catalogue';

type Query = { graph: (input: { entity: string; fields: string[]; filters?: Record<string, unknown> }) => Promise<{ data: any[] }> };
type Logger = { info: (message: string) => void; warn: (message: string) => void };

export function demoImageBaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const explicit = env.DEMO_IMAGE_BASE_URL?.trim();
  const fromCors = env.STORE_CORS?.split(',').map((origin) => origin.trim()).find((origin) => /^https?:\/\//.test(origin));
  return (explicit || fromCors || 'http://localhost:3000').replace(/\/$/, '');
}

export function assertSeedAllowed(env: NodeJS.ProcessEnv = process.env): void {
  if (env.NODE_ENV === 'production' && env.LOPAWORLD_DEMO_SEED !== 'yes') {
    throw new Error('Refusing to load demo products in production. Demo prices and stock are placeholders; set LOPAWORLD_DEMO_SEED=yes to load them anyway, and remove them later with seed:demo:remove.');
  }
}

const sku = (handle: string, size: string) => `DEMO-${handle}-${size}`.toUpperCase().replace(/[^A-Z0-9]+/g, '-');

/** The Medusa product payload for one demo product. Exported for unit tests. */
export function demoProductInput(product: DemoProduct, ctx: { imageBase: string; categoryId?: string; salesChannelId: string; shippingProfileId: string }) {
  const sizes = product.madeToOrder ? [MADE_TO_MEASURE] : Object.keys(product.stock);
  return {
    title: product.title,
    subtitle: product.subtitle,
    handle: product.handle,
    description: product.description,
    status: ProductStatus.PUBLISHED,
    shipping_profile_id: ctx.shippingProfileId,
    category_ids: ctx.categoryId ? [ctx.categoryId] : [],
    sales_channels: [{ id: ctx.salesChannelId }],
    thumbnail: `${ctx.imageBase}/media/catalogue/${product.images[0].file}`,
    images: product.images.map(({ file }) => ({ url: `${ctx.imageBase}/media/catalogue/${file}` })),
    options: [
      { title: 'Size', values: sizes },
      { title: 'Colour', values: [product.colour.name] },
    ],
    variants: sizes.map((size) => ({
      title: `${size} / ${product.colour.name}`,
      sku: sku(product.handle, size),
      options: { Size: size, Colour: product.colour.name },
      manage_inventory: !product.madeToOrder,
      allow_backorder: Boolean(product.madeToOrder),
      prices: [{ amount: product.price, currency_code: 'ngn' }],
      ...(product.colour.hex ? { metadata: { swatch_hex: product.colour.hex } } : {}),
    })),
    metadata: {
      demo: true,
      label: product.label,
      image_alt_texts: product.images.map(({ alt }) => alt),
      occasion: product.occasion,
      source_post: product.sourcePost,
      ...(product.fit ? { fit: product.fit } : {}),
      ...(product.fabric ? { fabric: product.fabric } : {}),
      ...(product.care ? { care: product.care } : {}),
      ...(product.madeToOrder ? { made_to_order: true, lead_time_days: product.madeToOrder.leadTimeDays } : { made_to_order: false }),
      ...(product.completeTheLook?.length ? { complete_the_look: product.completeTheLook } : {}),
    },
  };
}

export default async function seedDemoData({ container }: ExecArgs): Promise<void> {
  assertSeedAllowed();
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as Logger;
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as Query;
  const link = container.resolve(ContainerRegistrationKeys.LINK) as { create: (links: unknown) => Promise<unknown> };
  const fulfillment = container.resolve(Modules.FULFILLMENT) as any;
  const imageBase = demoImageBaseUrl();
  logger.info(`Demo seed: images from ${imageBase}/media/catalogue`);

  // Store + default sales channel ------------------------------------------------------------
  const { data: [store] } = await query.graph({ entity: 'store', fields: ['id', 'default_sales_channel_id', 'supported_currencies.currency_code', 'supported_currencies.is_default'] });
  let salesChannelId: string = store.default_sales_channel_id;
  if (!salesChannelId) {
    const { data: channels } = await query.graph({ entity: 'sales_channel', fields: ['id'] });
    salesChannelId = channels[0]?.id;
    if (!salesChannelId) {
      const { result } = await createSalesChannelsWorkflow(container).run({ input: { salesChannelsData: [{ name: 'Lopaworld storefront' }] } });
      salesChannelId = result[0].id;
      logger.info('Created sales channel.');
    }
  }
  const currencies = (store.supported_currencies ?? []) as Array<{ currency_code: string; is_default: boolean }>;
  if (!store.default_sales_channel_id || !currencies.some(({ currency_code }) => currency_code === 'ngn')) {
    await updateStoresWorkflow(container).run({ input: {
      selector: { id: store.id },
      update: {
        default_sales_channel_id: salesChannelId,
        supported_currencies: currencies.some(({ currency_code }) => currency_code === 'ngn')
          ? currencies
          : [...currencies.map((currency) => ({ ...currency, is_default: false })), { currency_code: 'ngn', is_default: true }],
      },
    } });
    logger.info('Store: NGN currency and default sales channel set.');
  }

  // NGN region + tax region --------------------------------------------------------------------
  const { data: regions } = await query.graph({ entity: 'region', fields: ['id', 'currency_code'] });
  let region = regions.find(({ currency_code }) => currency_code === 'ngn');
  if (!region) {
    const { result } = await createRegionsWorkflow(container).run({ input: { regions: [{ name: 'Nigeria', currency_code: 'ngn', countries: ['ng'], payment_providers: ['pp_system_default'] }] } });
    region = result[0];
    logger.info('Created the Nigeria (NGN) region.');
  }
  const { data: taxRegions } = await query.graph({ entity: 'tax_region', fields: ['id', 'country_code'] });
  if (!taxRegions.some(({ country_code }) => country_code === 'ng')) {
    await createTaxRegionsWorkflow(container).run({ input: [{ country_code: 'ng', provider_id: 'tp_system' }] });
  }

  // Stock location, fulfilment and a demo delivery option ---------------------------------------
  const { data: locations } = await query.graph({ entity: 'stock_location', fields: ['id', 'name'] });
  let locationId: string = locations[0]?.id;
  if (!locationId) {
    const { result } = await createStockLocationsWorkflow(container).run({ input: { locations: [{ name: 'Lagos studio', address: { city: 'Lagos', country_code: 'NG', address_1: '' } }] } });
    locationId = result[0].id;
    await link.create({ [Modules.STOCK_LOCATION]: { stock_location_id: locationId }, [Modules.FULFILLMENT]: { fulfillment_provider_id: 'manual_manual' } });
    await linkSalesChannelsToStockLocationWorkflow(container).run({ input: { id: locationId, add: [salesChannelId] } });
    logger.info('Created the Lagos studio stock location.');
  }

  const { data: profiles } = await query.graph({ entity: 'shipping_profile', fields: ['id', 'type'] });
  let shippingProfileId: string = (profiles.find(({ type }) => type === 'default') ?? profiles[0])?.id;
  if (!shippingProfileId) {
    const { result } = await createShippingProfilesWorkflow(container).run({ input: { data: [{ name: 'Default', type: 'default' }] } });
    shippingProfileId = result[0].id;
  }

  const { data: shippingOptions } = await query.graph({ entity: 'shipping_option', fields: ['id'] });
  if (!shippingOptions.length) {
    const fulfillmentSet = await fulfillment.createFulfillmentSets({
      name: 'Lagos studio delivery', type: 'shipping',
      service_zones: [{ name: 'Nigeria', geo_zones: [{ country_code: 'ng', type: 'country' }] }],
    });
    await link.create({ [Modules.STOCK_LOCATION]: { stock_location_id: locationId }, [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id } });
    await createShippingOptionsWorkflow(container).run({ input: [{
      name: 'Demo delivery', price_type: 'flat', provider_id: 'manual_manual',
      service_zone_id: fulfillmentSet.service_zones[0].id, shipping_profile_id: shippingProfileId,
      type: { label: 'Demo delivery', description: 'Placeholder delivery option for the demo catalogue.', code: 'demo-delivery' },
      prices: [{ currency_code: 'ngn', amount: 5000 }, { region_id: region.id, amount: 5000 }],
      rules: [{ attribute: 'enabled_in_store', value: 'true', operator: 'eq' }, { attribute: 'is_return', value: 'false', operator: 'eq' }],
    }] });
    logger.info('Created a demo delivery option (₦5,000 placeholder).');
  }

  // Publishable key ----------------------------------------------------------------------------
  const { data: keys } = await query.graph({ entity: 'api_key', fields: ['id', 'token', 'type', 'revoked_at'] });
  let publishable = keys.find(({ type, revoked_at }) => type === 'publishable' && !revoked_at);
  if (!publishable) {
    const { result } = await createApiKeysWorkflow(container).run({ input: { api_keys: [{ title: 'Storefront', type: 'publishable', created_by: '' }] } });
    publishable = result[0];
    await linkSalesChannelsToApiKeyWorkflow(container).run({ input: { id: publishable.id, add: [salesChannelId] } });
    logger.info(`Created publishable key — set NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${publishable.token}`);
  }

  // Categories and collection -------------------------------------------------------------------
  const { data: existingCategories } = await query.graph({ entity: 'product_category', fields: ['id', 'handle'] });
  const categoryIds = new Map<string, string>(existingCategories.map(({ handle, id }) => [handle, id]));
  const missingCategories = DEMO_CATEGORIES.filter(({ handle }) => !categoryIds.has(handle));
  if (missingCategories.length) {
    const { result } = await createProductCategoriesWorkflow(container).run({ input: { product_categories: missingCategories.map(({ handle, name }) => ({ handle, name, is_active: true, metadata: { demo: true } })) } });
    for (const category of result) categoryIds.set(category.handle, category.id);
  }
  const { data: collections } = await query.graph({ entity: 'product_collection', fields: ['id', 'handle'] });
  let collectionId: string | undefined = collections.find(({ handle }) => handle === DEMO_COLLECTION.handle)?.id;
  if (!collectionId) {
    const { result } = await createCollectionsWorkflow(container).run({ input: { collections: [{ ...DEMO_COLLECTION, metadata: { demo: true } }] } });
    collectionId = result[0].id;
  }

  // Products ------------------------------------------------------------------------------------
  const { data: existingProducts } = await query.graph({ entity: 'product', fields: ['id', 'handle'] });
  const existingHandles = new Set(existingProducts.map(({ handle }) => handle));
  const toCreate = DEMO_PRODUCTS.filter(({ handle }) => !existingHandles.has(handle));
  if (!toCreate.length) {
    logger.info('Demo seed: every demo product already exists. Nothing to do.');
    return;
  }
  const { result: created } = await createProductsWorkflow(container).run({ input: {
    products: toCreate.map((product) => demoProductInput(product, { imageBase, categoryId: categoryIds.get(product.category), salesChannelId, shippingProfileId })),
  } });
  await batchLinkProductsToCollectionWorkflow(container).run({ input: { id: collectionId, add: created.map(({ id }) => id), remove: [] } });

  // Stock levels for ready-to-wear variants.
  const stockBySku = new Map<string, number>();
  for (const product of toCreate) if (!product.madeToOrder) for (const [size, units] of Object.entries(product.stock)) stockBySku.set(sku(product.handle, size), units);
  const { data: items } = await query.graph({ entity: 'inventory_item', fields: ['id', 'sku', 'location_levels.location_id'], filters: { sku: [...stockBySku.keys()] } });
  const levels = items
    .filter((item) => !(item.location_levels ?? []).some((level: { location_id: string }) => level.location_id === locationId))
    .map((item) => ({ inventory_item_id: item.id, location_id: locationId, stocked_quantity: stockBySku.get(item.sku) ?? 0 }));
  if (levels.length) await createInventoryLevelsWorkflow(container).run({ input: { inventory_levels: levels } });

  const byLabel = new Map<string, number>();
  for (const product of toCreate) byLabel.set(product.label, (byLabel.get(product.label) ?? 0) + 1);
  logger.info(`Demo seed: created ${created.length} products (${[...byLabel].map(([label, n]) => `${label} ${n}`).join(', ')}) with ${levels.length} stock levels.`);
}
