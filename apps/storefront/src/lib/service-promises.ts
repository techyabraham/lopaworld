/**
 * Delivery, returns, payment and support promises for the service strip.
 *
 * STARTER COPY: written as best-practice placeholders at the owner's request (16 Dec 2026, see
 * docs/DECISIONS.md D-SVC-1). It is NOT confirmed Lopaworld policy. The owner edits it in Payload →
 * Globals → Service promises; once that global holds items, these starters are no longer used.
 */
export type PromiseIcon = 'delivery' | 'returns' | 'secure' | 'support' | 'measure' | 'gift';
export type ServicePromise = { icon: PromiseIcon; title: string; detail: string; url: string | null };

export const PROMISE_ICONS: PromiseIcon[] = ['delivery', 'returns', 'secure', 'support', 'measure', 'gift'];

export const STARTER_PROMISES: ServicePromise[] = [
  { icon: 'delivery', title: 'Delivery across Nigeria', detail: 'Lagos in 1–3 working days; other states in 3–7 working days, tracked to your door.', url: '/track-order' },
  { icon: 'returns', title: '7-day returns', detail: 'Ready-to-wear pieces can be returned unworn, with tags, within 7 days of delivery. Made-to-measure is final sale.', url: null },
  { icon: 'secure', title: 'Secure payment', detail: 'Pay safely with Paystack by card, bank transfer or USSD.', url: null },
  { icon: 'support', title: 'Here to help', detail: 'Sizing and styling help Monday to Saturday, 9am–6pm WAT.', url: null },
];

type Raw = { enabled?: boolean | null; items?: Array<{ icon?: string | null; title?: string | null; detail?: string | null; url?: string | null } | null> | null } | null;

/** CMS items when the global has any; the starters when it is empty or unreadable; nothing when switched off. */
export function resolvePromises(raw: Raw): ServicePromise[] {
  if (raw?.enabled === false) return [];
  const items = (raw?.items ?? []).flatMap((item) => {
    const title = item?.title?.trim();
    const detail = item?.detail?.trim();
    if (!title || !detail) return [];
    const icon = PROMISE_ICONS.includes(item?.icon as PromiseIcon) ? (item!.icon as PromiseIcon) : 'delivery';
    const url = item?.url?.trim();
    return [{ icon, title, detail, url: url && (url.startsWith('/') || url.startsWith('https://')) ? url : null }];
  });
  return items.length ? items.slice(0, 6) : STARTER_PROMISES;
}
