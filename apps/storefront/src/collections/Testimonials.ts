import type { CollectionConfig } from 'payload';
import { LABELS } from '@lopaworld/types';
import { authenticatedWrite, publishedRead } from '../access/cms';

/**
 * Real customer words only. The homepage section stays hidden until at least one testimonial is
 * published, and publishing requires the customer's consent to be recorded. Never write or
 * paraphrase a testimonial on a customer's behalf.
 */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  access: { read: publishedRead, create: authenticatedWrite, update: authenticatedWrite, delete: authenticatedWrite },
  admin: {
    useAsTitle: 'customerName',
    defaultColumns: ['customerName', 'label', 'rating', 'updatedAt'],
    description: 'Customer testimonials shown on the homepage. Publish only real words, with the customer\'s consent.',
  },
  versions: { drafts: true },
  defaultSort: 'order',
  fields: [
    { name: 'quote', type: 'textarea', required: true, maxLength: 420, admin: { description: 'The customer\'s own words, unedited apart from spelling.' } },
    { name: 'customerName', type: 'text', required: true, admin: { description: 'As the customer agreed to be named, e.g. "Adaeze O."' } },
    { name: 'location', type: 'text', admin: { description: 'Optional city, e.g. "Lagos".' } },
    {
      name: 'label', type: 'select',
      options: LABELS.map(({ name, slug }) => ({ label: name, value: slug })),
      admin: { description: 'The label the customer bought from (optional).' },
    },
    { name: 'productHandle', type: 'text', admin: { description: 'Optional Medusa product handle the customer bought, to link the piece.' } },
    { name: 'rating', type: 'number', min: 1, max: 5, admin: { description: 'Optional star rating the customer gave (1–5).' } },
    { name: 'photo', type: 'upload', relationTo: 'media', filterOptions: { rightsConfirmed: { equals: true } }, admin: { description: 'Optional customer photo; rights must be confirmed on the media item.' } },
    { name: 'source', type: 'select', options: [
      { label: 'Direct message', value: 'direct' },
      { label: 'Instagram', value: 'instagram' },
      { label: 'Review form', value: 'review' },
      { label: 'Email', value: 'email' },
      { label: 'Other', value: 'other' },
    ] },
    { name: 'consentConfirmed', type: 'checkbox', required: true, defaultValue: false, label: 'The customer agreed to be quoted on the website', admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, admin: { position: 'sidebar', description: 'Lower numbers show first.' } },
  ],
  hooks: {
    beforeChange: [({ data }) => {
      if (data?._status === 'published' && !data?.consentConfirmed) {
        throw new Error('Confirm the customer agreed to be quoted before publishing this testimonial.');
      }
      return data;
    }],
  },
};
