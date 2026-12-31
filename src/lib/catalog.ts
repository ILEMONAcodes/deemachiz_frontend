// Typed catalog service for the Hollin-style storefront.
// Real path: GET /products on the existing FastAPI backend
// (NEXT_PUBLIC_API_BASE_URL — the one env-var convention).
// Fallback: clearly-labelled CONCEPT data (sample names/prices, contract in
// ecommerce-crazy/hollin-contract.md) so the experience is judgeable before
// backend connection. Concept prices are NOT real prices; the UI badges
// them whenever source === 'concept'.
// Imagery: transparent cutouts at /images/concept/<file>; card grounds are
// CSS colour, never baked into the image.

export type BeddingKind = 'pillow' | 'duvet' | 'sheet' | 'topper';

export interface ShopProduct {
  id: number;
  name: string;
  category: string;
  kind: BeddingKind;
  description: string;
  price: number; // NGN
  /** Cutout image (API image_url, or concept cutout by kind). Always set. */
  imageUrl: string;
  /** Flat card ground colour behind the cutout. */
  ground: string;
  source: 'api' | 'concept';
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'https://deemachiz-backend.onrender.com';

export const formatNGN = (n: number) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(n);

export const HERO_IMAGE = '/images/concept/hero-duvet.png';

/** Card grounds from the reference palette (ANATOMY.md §4). */
export const GROUNDS = [
  '#B6C3A5', // sage
  '#F0B8BE', // pink
  '#C7BCE5', // lavender
  '#7FB8E8', // sky
  '#A7DAB7', // mint
  '#F6DF66', // yellow
  '#476184', // slate
  '#ED3311', // brand red
];

// CONCEPT catalogue — sample data only, replace with real catalogue.
// Ids/names/prices/images/grounds per hollin-contract.md.
export const CONCEPT_PRODUCTS: ShopProduct[] = [
  {
    id: 9001, name: 'Cloud Nine Pillow', category: 'Pillows', kind: 'pillow',
    description: 'Plush fill that squishes deep and settles slow. The pillow the whole bed is built around.',
    price: 28500, imageUrl: '/images/concept/cloud-pillow.png', ground: '#B6C3A5', source: 'concept',
  },
  {
    id: 9002, name: 'Support Pillow', category: 'Pillows', kind: 'pillow',
    description: 'For side sleepers who want their neck held properly. Firm, calm, no arguments at 2am.',
    price: 32000, imageUrl: '/images/concept/support-pillow.png', ground: '#C7BCE5', source: 'concept',
  },
  {
    id: 9003, name: 'Cloud Duvet Set', category: 'Duvets', kind: 'duvet',
    description: 'Warm without the Lagos-night sweat trap. A duvet set with main-character energy.',
    price: 68000, imageUrl: '/images/concept/cloud-duvet.png', ground: '#F0B8BE', source: 'concept',
  },
  {
    id: 9004, name: 'Hotel Duvet Set', category: 'Duvets', kind: 'duvet',
    description: 'Cream, hotel weight, crisp edges. The bed becomes the best seat in the house.',
    price: 84500, imageUrl: '/images/concept/hotel-duvet.png', ground: '#ED3311', source: 'concept',
  },
  {
    id: 9005, name: 'Cool Sheet Set', category: 'Sheets', kind: 'sheet',
    description: 'Cool-touch sheets that feel like the pillow side nobody has slept on yet. All night.',
    price: 46000, imageUrl: '/images/concept/cool-sheets.png', ground: '#7FB8E8', source: 'concept',
  },
  {
    id: 9006, name: 'Terracotta Sheet Set', category: 'Sheets', kind: 'sheet',
    description: 'Warm earth colour, five-star crisp, home soft. Guests will ask where you got it.',
    price: 52500, imageUrl: '/images/concept/terracotta-sheets.png', ground: '#B6C3A5', source: 'concept',
  },
  {
    id: 9007, name: 'Featherfall Topper', category: 'Toppers', kind: 'topper',
    description: 'Turns a tired mattress into a rumour of a cloud. Three inches of forgiveness.',
    price: 97000, imageUrl: '/images/concept/featherfall-topper.png', ground: '#A7DAB7', source: 'concept',
  },
  {
    id: 9008, name: 'Weighted Blanket', category: 'Toppers', kind: 'topper',
    description: 'A knitted hug with a bedtime. Heavy in the way that makes sleep come faster.',
    price: 89000, imageUrl: '/images/concept/weighted-blanket.png', ground: '#476184', source: 'concept',
  },
];

/** Concept cutout used when an API product has no image_url of its own. */
const CONCEPT_IMAGE_BY_KIND: Record<BeddingKind, string> = {
  pillow: '/images/concept/cloud-pillow.png',
  duvet: '/images/concept/cloud-duvet.png',
  sheet: '/images/concept/cool-sheets.png',
  topper: '/images/concept/featherfall-topper.png',
};

function kindFromCategory(category: string): BeddingKind {
  const c = category.toLowerCase();
  if (c.includes('duvet') || c.includes('comfort') || c.includes('blanket')) return 'duvet';
  if (c.includes('sheet')) return 'sheet';
  if (c.includes('topper') || c.includes('mattress')) return 'topper';
  return 'pillow';
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalize(raw: any, i: number): ShopProduct {
  const category = String(raw.category || 'Bedding');
  const kind = kindFromCategory(category);
  return {
    id: Number(raw.id),
    name: String(raw.title || raw.name || 'Deemachiz bedding'),
    category,
    kind,
    description: String(raw.description || ''),
    price: Number(raw.price || 0),
    imageUrl: raw.image_url || CONCEPT_IMAGE_BY_KIND[kind],
    ground: GROUNDS[i % GROUNDS.length],
    source: 'api',
  };
}

async function fetchJson(path: string, timeoutMs = 3500): Promise<any> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(String(res.status));
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

function forceConcept(): boolean {
  // Dev/screenshot affordance: /?concept=1 always shows labelled sample data.
  return typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('concept');
}

export async function fetchProducts(): Promise<{ products: ShopProduct[]; source: 'api' | 'concept' }> {
  if (!forceConcept()) {
    try {
      const data = await fetchJson('/products');
      const list = Array.isArray(data) ? data : data?.items || data?.products || [];
      if (list.length) return { products: list.map(normalize), source: 'api' };
    } catch {
      /* fall through to concept */
    }
  }
  return { products: CONCEPT_PRODUCTS, source: 'concept' };
}

export async function fetchProduct(id: number): Promise<ShopProduct | null> {
  const concept = CONCEPT_PRODUCTS.find((p) => p.id === id);
  if (concept && (forceConcept() || id >= 9000)) return concept;
  try {
    const data = await fetchJson(`/products/${id}`);
    if (data && (data.id || data.title || data.name)) return normalize(data, id);
  } catch {
    /* fall through */
  }
  return concept || null;
}
