/**
 * Demo catalogue for local, staging and showcase builds.
 *
 * Every product is real Lopaworld work, photographed from the labels' public Instagram posts
 * (see apps/storefront/public/media/catalogue/manifest.json). Titles and descriptions follow the
 * post captions. PRICES, SIZE RUNS, STOCK AND LEAD TIMES ARE ILLUSTRATIVE PLACEHOLDERS, NOT
 * CONFIRMED BUSINESS FACTS: every product carries `metadata.demo = true` and is removed by
 * `pnpm --filter @lopaworld/medusa seed:demo:remove`.
 */
import type { LabelSlug } from '@lopaworld/types';

export type DemoCategory = { handle: string; name: string };

export type DemoProduct = {
  handle: string;
  title: string;
  subtitle: string;
  description: string;
  label: LabelSlug;
  category: string;
  /** Major units (Naira). Placeholder. */
  price: number;
  /** hex drives the tile/PDP swatch; leave it out for prints and multicolour pieces (shown as text). */
  colour: { name: string; hex?: string };
  /** Size → units in stock. Ignored for made-to-order products. */
  stock: Record<string, number>;
  images: Array<{ file: string; alt: string }>;
  madeToOrder?: { leadTimeDays: number };
  fit?: string;
  fabric?: string;
  care?: string;
  occasion: string[];
  sourcePost: string;
  completeTheLook?: string[];
};

export const DEMO_COLLECTION = { handle: 'the-drop', title: 'The Drop' };

export const DEMO_CATEGORIES: DemoCategory[] = [
  { handle: 'dresses', name: 'Dresses' },
  { handle: 'sets', name: 'Sets & co-ords' },
  { handle: 'jumpsuits', name: 'Jumpsuits' },
  { handle: 'trousers', name: 'Trousers' },
  { handle: 'native-wear', name: 'Native wear' },
  { handle: 'suits', name: 'Suits & tuxedos' },
  { handle: 'gowns', name: 'Gowns' },
];

const WOMEN = ['UK 8', 'UK 10', 'UK 12', 'UK 14', 'UK 16'];
const LETTERS = ['S', 'M', 'L', 'XL'];
const stock = (sizes: string[], units: number[]) => Object.fromEntries(sizes.map((size, i) => [size, units[i] ?? 0]));

export const DEMO_PRODUCTS: DemoProduct[] = [
  // ── Lopa Fashion ──────────────────────────────────────────────────────────────
  {
    handle: 'handcrafted-crochet-dress',
    title: 'Handcrafted Crochet Dress',
    subtitle: 'One-shoulder, granny-square crochet',
    description: 'Handcrafted crochet. Bold colour. Timeless silhouette. A one-shoulder statement dress worked in granny squares, cinched with a tonal belt — Lopa Fashion, where art meets wear.',
    label: 'fashion', category: 'dresses', price: 85000,
    colour: { name: 'Multicolour' },
    stock: stock(WOMEN, [2, 4, 3, 1, 0]),
    images: [
      { file: 'fashion-crochet-dress-01.jpg', alt: 'Model in the multicolour crochet dress, wide-brim hat and cat-eye sunglasses, full length.' },
      { file: 'fashion-crochet-dress-02.jpg', alt: 'Close view of the crochet dress showing the granny-square pattern and one-shoulder neckline.' },
      { file: 'fashion-crochet-dress-03.jpg', alt: 'Front three-quarter view of the crochet dress with white strappy heels.' },
      { file: 'fashion-crochet-dress-04.jpg', alt: 'Back view of the crochet dress.' },
    ],
    fit: 'Close to the body with natural stretch. Mid-thigh length.',
    fabric: 'Hand-crocheted cotton-blend yarn.',
    care: 'Hand wash cold, dry flat. Do not hang.',
    occasion: ['day-party', 'vacation', 'birthday'],
    sourcePost: 'https://www.instagram.com/lopafashion/p/Dc03A3ejXvV/',
    completeTheLook: ['monochrome-crop-top-and-mini-set', 'white-halter-resort-jumpsuit'],
  },
  {
    handle: 'mustard-embroidered-set',
    title: 'Mustard Embroidered Set',
    subtitle: 'Strapless bodice jacket and straight trousers',
    description: 'A mustard two-piece finished with Lopa Fashion’s signature green embroidery running down the front — a sculpted bodice-jacket over clean, full-length trousers.',
    label: 'fashion', category: 'sets', price: 120000,
    colour: { name: 'Mustard', hex: '#C8961E' },
    stock: stock(WOMEN, [1, 2, 2, 1, 1]),
    images: [
      { file: 'fashion-mustard-set-01.jpg', alt: 'Model in the mustard two-piece with green embroidery, full length against a dark backdrop.' },
      { file: 'fashion-mustard-set-02.jpg', alt: 'Detail of the green signature embroidery on the mustard bodice.' },
    ],
    fit: 'Structured bodice; trousers sit at the natural waist with a straight leg.',
    fabric: 'Mid-weight suiting with machine embroidery.',
    care: 'Dry clean only.',
    occasion: ['owambe', 'work', 'dinner'],
    sourcePost: 'https://www.instagram.com/lopafashion/p/DcwAThIjdsc/',
    completeTheLook: ['brocade-balloon-trousers'],
  },
  {
    handle: 'monochrome-crop-top-and-mini-set',
    title: 'Monochrome Crop Top & Mini Set',
    subtitle: 'Crisp white crop top, tailored mini skirt',
    description: 'Monochrome magic in motion: a crisp white crop top with a shawl collar and a tailored mini skirt. Clean lines, bold confidence, premium finish — style it with thigh-high boots and a mini bag.',
    label: 'fashion', category: 'sets', price: 75000,
    colour: { name: 'White', hex: '#F4F1EA' },
    stock: stock(WOMEN, [3, 5, 4, 2, 1]),
    images: [
      { file: 'fashion-monochrome-set-01.jpg', alt: 'Model walking in the white crop top and mini skirt with white thigh-high boots on a Lagos street.' },
      { file: 'fashion-monochrome-set-02.jpg', alt: 'Close view of the white crop top with shawl collar and textured mini skirt.' },
    ],
    fit: 'Cropped above the waist; skirt sits high with a short hem.',
    fabric: 'Textured cotton blend.',
    care: 'Gentle machine wash 30°C. Cool iron.',
    occasion: ['day-party', 'night-out', 'birthday'],
    sourcePost: 'https://www.instagram.com/lopafashion/reel/Dc6CTNqN_Up/',
    completeTheLook: ['handcrafted-crochet-dress'],
  },
  {
    handle: 'white-halter-resort-jumpsuit',
    title: 'White Halter Resort Jumpsuit',
    subtitle: 'Backless halter, wide fluid leg',
    description: 'Made for vacation. A white halter jumpsuit with an open back and a wide, fluid leg that moves like a gown — first made for a client’s escape to Mauritius.',
    label: 'fashion', category: 'jumpsuits', price: 95000,
    colour: { name: 'White', hex: '#F7F6F3' },
    stock: stock(LETTERS, [2, 3, 2, 0]),
    images: [
      { file: 'fashion-resort-jumpsuit-01.jpg', alt: 'Model in the white halter jumpsuit with sunglasses and a white bag at a beach resort.' },
      { file: 'fashion-resort-jumpsuit-02.jpg', alt: 'Back view of the jumpsuit showing the open halter back.' },
      { file: 'fashion-resort-jumpsuit-03.jpg', alt: 'The jumpsuit in motion on a resort boardwalk lined with palm trees.' },
      { file: 'fashion-resort-jumpsuit-04.jpg', alt: 'Wide view of the backless jumpsuit walking towards the palms.' },
    ],
    fit: 'Relaxed through the body; halter ties at the neck.',
    fabric: 'Lightweight crepe.',
    care: 'Gentle machine wash 30°C. Hang to dry.',
    occasion: ['vacation', 'day-party'],
    sourcePost: 'https://www.instagram.com/lopafashion/reel/DIB2siItvol/',
  },
  {
    handle: 'draped-halter-mini-set',
    title: 'Draped Halter Mini Set',
    subtitle: 'Cowl halter top, waffle-knit mini skirt',
    description: 'A cream draped halter that falls into a sweeping panel, paired with a fitted waffle-knit mini skirt. Soft texture, sharp attitude.',
    label: 'fashion', category: 'sets', price: 68000,
    colour: { name: 'Cream', hex: '#EDE3CC' },
    stock: stock(LETTERS, [4, 3, 1, 1]),
    images: [
      { file: 'fashion-draped-halter-set-01.jpg', alt: 'Model in the cream draped halter top and mini skirt, taking a mirror selfie.' },
      { file: 'fashion-draped-halter-set-02.jpg', alt: 'Close view of the waffle-knit texture and draped halter panel.' },
    ],
    fit: 'Halter top ties at the neck; skirt is fitted.',
    fabric: 'Waffle-knit cotton blend.',
    care: 'Hand wash cold, dry flat.',
    occasion: ['night-out', 'birthday'],
    sourcePost: 'https://www.instagram.com/lopafashion/reel/DNI0_7Zqio9/',
  },
  {
    handle: 'brocade-balloon-trousers',
    title: 'Bronze Balloon Trousers',
    subtitle: 'Sculpted barrel leg in textured bronze',
    description: 'She wanted a look that speaks elegance. Sculpted balloon trousers in a textured bronze weave, cut to stand away from the leg — shown with a pastel brocade wrap jacket.',
    label: 'fashion', category: 'trousers', price: 55000,
    colour: { name: 'Bronze', hex: '#9C7B4E' },
    stock: stock(WOMEN, [1, 3, 3, 2, 2]),
    images: [
      { file: 'fashion-balloon-trousers-01.jpg', alt: 'Model in bronze balloon trousers and a pastel brocade wrap jacket, standing by a car.' },
      { file: 'fashion-balloon-trousers-02.jpg', alt: 'The bronze balloon trousers styled with a pastel jacket and gold sandals.' },
      { file: 'fashion-balloon-trousers-03.jpg', alt: 'Detail of the textured bronze weave and barrel leg.' },
    ],
    fit: 'High waist; voluminous barrel leg tapering to the ankle.',
    fabric: 'Textured woven blend.',
    care: 'Dry clean recommended.',
    occasion: ['owambe', 'dinner', 'work'],
    sourcePost: 'https://www.instagram.com/lopafashion/p/Dfm5N1aEcF7/',
    completeTheLook: ['mustard-embroidered-set'],
  },

  // ── Other labels ──────────────────────────────────────────────────────────────
  {
    handle: 'gold-flare-set',
    title: 'Gold Flare Set',
    subtitle: 'Cropped top, flare trousers and oversized bomber',
    description: 'Metallic gold from collar to hem: a cropped top, flared trousers and an oversized bomber, styled with a soft pink accent.',
    label: 'men', category: 'sets', price: 185000,
    colour: { name: 'Gold', hex: '#B8A06A' },
    stock: stock(LETTERS, [1, 2, 2, 1]),
    images: [
      { file: 'men-gold-flare-set-01.jpg', alt: 'Model in the metallic gold cropped top, flared trousers and bomber with a pink bag.' },
      { file: 'men-gold-flare-set-02.jpg', alt: 'Close view of the gold bomber and cropped top.' },
    ],
    fabric: 'Metallic woven blend.',
    care: 'Dry clean only.',
    occasion: ['night-out', 'birthday'],
    sourcePost: 'https://www.instagram.com/lopafashion/p/Dc_TX7eDTDO/',
  },
  {
    handle: 'yoruba-heritage-agbada',
    title: 'Yoruba Heritage Agbada',
    subtitle: 'Three-piece, embroidered, with fila',
    description: 'A statement of cultural pride and royalty: a richly embroidered brown agbada over buba and sokoto, finished with coral beads and a matching fila.',
    label: 'trybe', category: 'native-wear', price: 350000,
    colour: { name: 'Brown', hex: '#7A5232' },
    stock: {},
    madeToOrder: { leadTimeDays: 21 },
    images: [
      { file: 'trybe-heritage-agbada-01.jpg', alt: 'Brown embroidered three-piece agbada with coral beads and a matching fila cap on a mannequin.' },
      { file: 'trybe-heritage-agbada-02.jpg', alt: 'Detail of the agbada embroidery and coral beads.' },
    ],
    fabric: 'Hand-woven aso-oke with embroidery.',
    care: 'Dry clean only.',
    occasion: ['owambe', 'wedding'],
    sourcePost: 'https://www.instagram.com/lopa_trybe/p/DUD1PVkDSyB/',
  },
  {
    handle: 'piped-black-tuxedo',
    title: 'Black Tuxedo with Silver Piping',
    subtitle: 'Bespoke two-piece',
    description: 'A formal black suit edged in silver-grey piping — cut to measure by Lopa Prime for the arrival.',
    label: 'prime', category: 'suits', price: 420000,
    colour: { name: 'Black', hex: '#141414' },
    stock: {},
    madeToOrder: { leadTimeDays: 14 },
    images: [
      { file: 'prime-piped-tuxedo-01.jpg', alt: 'Two models in black suits with silver-grey piping against a dark backdrop.' },
      { file: 'prime-piped-tuxedo-02.jpg', alt: 'Model in the black piped tuxedo, three-quarter view.' },
    ],
    fabric: 'Wool-blend suiting with satin piping.',
    care: 'Dry clean only.',
    occasion: ['wedding', 'black-tie'],
    sourcePost: 'https://www.instagram.com/lopaprime/p/DLKvc2UioC_/',
  },
  {
    handle: 'peach-embroidered-asoebi-gown',
    title: 'Peach Embroidered Asoebi Gown',
    subtitle: 'Corset bodice, sheer sleeves, lace skirt',
    description: 'For the Asoebi moment: a fitted peach gown with intricate embroidery, sheer sleeves and a sculpted bodice, styled with a gold gele.',
    label: 'next', category: 'gowns', price: 280000,
    colour: { name: 'Peach', hex: '#F2A48A' },
    stock: {},
    madeToOrder: { leadTimeDays: 21 },
    images: [
      { file: 'next-asoebi-gown-01.jpg', alt: 'Model in the peach embroidered asoebi gown and gold gele, full length.' },
      { file: 'next-asoebi-gown-02.jpg', alt: 'Close view of the corset bodice, sheer sleeves and gele.' },
    ],
    fabric: 'Corded lace with tulle sleeves.',
    care: 'Dry clean only.',
    occasion: ['owambe', 'wedding'],
    sourcePost: 'https://www.instagram.com/lopanext/p/Dc3zsrJDXDG/',
  },
  {
    handle: 'timeless-wedding-gown',
    title: 'Timeless Wedding Gown',
    subtitle: 'Bespoke, lace-up back, cathedral train',
    description: 'Designed through sketches, fabric selection and fittings: a fitted white gown with a lace-up back and a flowing cathedral train — made to be her forever.',
    label: 'bridal', category: 'gowns', price: 1200000,
    colour: { name: 'Ivory', hex: '#FBF8F1' },
    stock: {},
    madeToOrder: { leadTimeDays: 60 },
    images: [
      { file: 'bridal-wedding-gown-01.jpg', alt: 'Bride in a white fitted gown with lace-up back, veil and long train.' },
      { file: 'bridal-wedding-gown-02.jpg', alt: 'Closer view of the lace-up back and veil.' },
    ],
    fabric: 'Duchess satin and organza.',
    care: 'Specialist dry clean only.',
    occasion: ['wedding'],
    sourcePost: 'https://www.instagram.com/lopabridal/p/DMaX3ZNou9s/',
  },
];

/** Made-to-order pieces are sold in one "Made to measure" size. */
export const MADE_TO_MEASURE = 'Made to measure';
