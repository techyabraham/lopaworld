import { describe, expect, it } from 'vitest';
import { validateProductForPublishing } from '../utils/product-validation';
import { DEMO_PRODUCTS, MADE_TO_MEASURE } from './demo-catalogue';
import { assertSeedAllowed, demoImageBaseUrl, demoProductInput } from './seed';

const ctx = { imageBase: 'https://shop.example', categoryId: 'pcat_1', salesChannelId: 'sc_1', shippingProfileId: 'sp_1' };

describe('demo catalogue', () => {
  it('passes the publish validator for every product, as created and as Query reads it back', () => {
    for (const product of DEMO_PRODUCTS) {
      const input = demoProductInput(product, ctx);
      const candidate = {
        id: product.handle, title: input.title, status: 'published', metadata: input.metadata, images: input.images,
        options: input.options.map(({ title, values }) => ({ title, values: values.map((value) => ({ id: 'v', value })) })),
        variants: input.variants.map((variant) => ({ ...variant, options: Object.values(variant.options).map((value) => ({ value })) })),
      };
      expect(validateProductForPublishing(candidate), product.handle).toEqual([]);
    }
  });

  it('has unique handles and SKUs, demo-tagged metadata and a Lopa Fashion range', () => {
    const inputs = DEMO_PRODUCTS.map((product) => demoProductInput(product, ctx));
    expect(new Set(inputs.map(({ handle }) => handle)).size).toBe(inputs.length);
    const skus = inputs.flatMap(({ variants }) => variants.map(({ sku }) => sku));
    expect(new Set(skus).size).toBe(skus.length);
    expect(inputs.every(({ metadata }) => metadata.demo === true)).toBe(true);
    expect(DEMO_PRODUCTS.filter(({ label }) => label === 'fashion').length).toBeGreaterThanOrEqual(6);
  });

  it('sells made-to-order pieces in one made-to-measure size that allows backorders', () => {
    const agbada = demoProductInput(DEMO_PRODUCTS.find(({ handle }) => handle === 'yoruba-heritage-agbada')!, ctx);
    expect(agbada.options[0].values).toEqual([MADE_TO_MEASURE]);
    expect(agbada.variants.every(({ allow_backorder, manage_inventory }) => allow_backorder && !manage_inventory)).toBe(true);
  });

  it('points images at the storefront and only references handles that exist', () => {
    const handles = new Set(DEMO_PRODUCTS.map(({ handle }) => handle));
    for (const product of DEMO_PRODUCTS) {
      for (const handle of product.completeTheLook ?? []) expect(handles.has(handle), `${product.handle} → ${handle}`).toBe(true);
      expect(demoProductInput(product, ctx).images.every(({ url }) => url.startsWith('https://shop.example/media/catalogue/'))).toBe(true);
    }
  });
});

describe('seed guards', () => {
  it('refuses production unless LOPAWORLD_DEMO_SEED=yes', () => {
    expect(() => assertSeedAllowed({ NODE_ENV: 'production' } as NodeJS.ProcessEnv)).toThrow(/Refusing/);
    expect(() => assertSeedAllowed({ NODE_ENV: 'production', LOPAWORLD_DEMO_SEED: 'yes' } as NodeJS.ProcessEnv)).not.toThrow();
    expect(() => assertSeedAllowed({ NODE_ENV: 'development' } as NodeJS.ProcessEnv)).not.toThrow();
  });

  it('builds image URLs from DEMO_IMAGE_BASE_URL, else the first STORE_CORS origin', () => {
    expect(demoImageBaseUrl({ DEMO_IMAGE_BASE_URL: 'https://www.lopaworld.com/' } as NodeJS.ProcessEnv)).toBe('https://www.lopaworld.com');
    expect(demoImageBaseUrl({ STORE_CORS: 'https://shop.example,http://localhost:3000' } as NodeJS.ProcessEnv)).toBe('https://shop.example');
    expect(demoImageBaseUrl({} as NodeJS.ProcessEnv)).toBe('http://localhost:3000');
  });
});
