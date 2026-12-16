import { describe, expect, it } from 'vitest';
import { resolvePromises, STARTER_PROMISES } from './service-promises';

describe('resolvePromises', () => {
  it('uses the starter promises until the owner saves items, and nothing when switched off', () => {
    expect(resolvePromises(null)).toEqual(STARTER_PROMISES);
    expect(resolvePromises({ enabled: true, items: [] })).toEqual(STARTER_PROMISES);
    expect(resolvePromises({ enabled: false, items: [{ title: 'A', detail: 'B' }] })).toEqual([]);
  });

  it('prefers CMS items, drops incomplete ones, guards icons and links, and caps at six', () => {
    const items = resolvePromises({ items: [
      { icon: 'returns', title: ' Free returns ', detail: '14 days.', url: '/pages/returns' },
      { icon: 'rocket', title: 'Fast', detail: 'Same day in Lekki.', url: 'javascript:alert(1)' },
      { title: 'No detail' },
      null,
    ] });
    expect(items).toEqual([
      { icon: 'returns', title: 'Free returns', detail: '14 days.', url: '/pages/returns' },
      { icon: 'delivery', title: 'Fast', detail: 'Same day in Lekki.', url: null },
    ]);
    expect(resolvePromises({ items: Array.from({ length: 8 }, (_, i) => ({ title: `T${i}`, detail: 'D' })) })).toHaveLength(6);
  });
});
