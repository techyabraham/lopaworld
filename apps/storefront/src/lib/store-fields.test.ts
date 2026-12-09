import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Medusa treats a bare name in `fields` as "return only these fields", which silently drops
 * title, handle, description and options. Every entry must add to the defaults with + or *.
 */
describe('product fields requested from the Store API', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it('only extends the default fields', async () => {
    vi.stubEnv('NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY', 'pk_test_unit');
    const fetchMock = vi.fn(async (url: string) => new Response(JSON.stringify(url.includes('/store/regions') ? { regions: [] } : { products: [], count: 0 }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.resetModules();
    const { listStoreProducts } = await import('./store');
    await listStoreProducts();
    const productsUrl = fetchMock.mock.calls.map(([url]) => String(url)).find((url) => url.includes('/store/products'));
    const fields = new URL(productsUrl!).searchParams.get('fields')!.split(',');
    expect(fields.length).toBeGreaterThan(0);
    for (const field of fields) expect(field, `"${field}" would replace Medusa's default product fields`).toMatch(/^[+*]/);
  });
});
