import type { GlobalConfig } from 'payload';
import { authenticatedWrite } from '../access/cms';
import { PROMISE_ICONS, STARTER_PROMISES } from '../lib/service-promises';

/** The delivery / returns / payment / support strip. Pre-filled with starter copy for the owner to confirm. */
export const ServicePromises: GlobalConfig = {
  slug: 'service-promises',
  label: 'Service promises',
  access: { read: () => true, update: authenticatedWrite },
  admin: { description: 'The strip of delivery, returns, payment and support promises on the homepage and product pages. The starter text is a best-practice placeholder: replace it with your confirmed policies.' },
  fields: [
    { name: 'enabled', type: 'checkbox', defaultValue: true, label: 'Show the strip' },
    {
      name: 'items', type: 'array', maxRows: 6,
      defaultValue: STARTER_PROMISES.map(({ icon, title, detail, url }) => ({ icon, title, detail, url: url ?? undefined })),
      admin: { description: 'Two to four items read best. Each title should be a short promise; the detail says exactly what it means.' },
      fields: [
        { name: 'icon', type: 'select', required: true, defaultValue: 'delivery', options: PROMISE_ICONS.map((value) => ({ label: value[0].toUpperCase() + value.slice(1), value })) },
        { name: 'title', type: 'text', required: true, maxLength: 40 },
        { name: 'detail', type: 'textarea', required: true, maxLength: 160 },
        { name: 'url', type: 'text', admin: { description: 'Optional link to the full policy, e.g. /pages/returns' } },
      ],
    },
  ],
};
