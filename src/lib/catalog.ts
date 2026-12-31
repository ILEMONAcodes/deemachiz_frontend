// Typed catalog service for the Midnight Sleep Club slice.
// Real path: GET /products on the existing FastAPI backend
// (NEXT_PUBLIC_API_BASE_URL — the one env-var convention).
// Fallback: clearly-labelled CONCEPT data (sample names/prices) so the
// experience is judgeable offline. Concept prices are NOT real prices;
// the UI badges them whenever source === 'concept'.

export type BeddingKind = 'pillow' | 'duvet' | 'sheet' | 'topper';

export interface ClubProduct {
  id: number;
  name: string;
  category: string;
  kind: BeddingKind;
  description: string;
  price: number; // NGN
  imageUrl?: string;
  /** 0–10. Drives the pillow-toy physics: softer = more squish, less bounce. */
  softness: number;
  /** Colourway for the authored SVG art when there is no photo. */
  hue: { main: string; shade: string; trim: string };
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

// CONCEPT catalogue — sample data only, replace with real catalogue.
export const CONCEPT_PRODUCTS: ClubProduct[] = [
  {
    id: 9001, name: 'Cloud Nine Pillow', category: 'Pillows', kind: 'pillow',
    description: 'The one you throw. Plush fill that squishes deep and settles slow, like it is thinking about your dreams.',
    price: 28500, softness: 9.2, source: 'concept',
    hue: { main: '#fff4e3', shade: '#e8d5b5', trim: '#ffce3d' },
  },
  {
    id: 9002, name: 'Midnight Firm Pillow', category: 'Pillows', kind: 'pillow',
    description: 'For side sleepers who want their neck held properly. Bounces back fast, argues with gravity.',
    price: 32000, softness: 5.4, source: 'concept',
    hue: { main: '#cdbcf0', shade: '#a58bd6', trim: '#171021' },
  },
  {
    id: 9003, name: 'Sunburst Duvet', category: 'Duvets', kind: 'duvet',
    description: 'A duvet with main-character energy. Warm without the Lagos-night sweat trap.',
    price: 68000, softness: 8.6, source: 'concept',
    hue: { main: '#ffce3d', shade: '#e8a90c', trim: '#fff4e3' },
  },
  {
    id: 9004, name: 'Plum Velvet Duvet', category: 'Duvets', kind: 'duvet',
    description: 'Deep plum, hotel weight, club manners. The bed becomes the best seat in the house.',
    price: 84500, softness: 8.1, source: 'concept',
    hue: { main: '#6d4a9e', shade: '#4c3074', trim: '#ffce3d' },
  },
  {
    id: 9005, name: 'Moonwash Sheet Set', category: 'Sheets', kind: 'sheet',
    description: 'Cool-touch sheets that feel like the pillow side nobody has slept on yet. All night.',
    price: 46000, softness: 7.8, source: 'concept',
    hue: { main: '#a8c8ec', shade: '#7ba3d4', trim: '#fff4e3' },
  },
  {
    id: 9006, name: 'Cream Hotel Sheet Set', category: 'Sheets', kind: 'sheet',
    description: 'Five-star crisp, home soft. The set that makes guests ask where you got it.',
    price: 52500, softness: 7.2, source: 'concept',
    hue: { main: '#f3e3c8', shade: '#dcc096', trim: '#6d4a9e' },
  },
  {
    id: 9007, name: 'Featherfall Topper', category: 'Toppers', kind: 'topper',
    description: 'Turns a tired mattress into a rumour of a cloud. Three inches of forgiveness.',
    price: 97000, softness: 9.6, source: 'concept',
    hue: { main: '#ffd9e8', shade: '#efa8c4', trim: '#171021' },
  },
  {
    id: 9008, name: 'Support Core Topper', category: 'Toppers', kind: 'topper',
    description: 'Firm where your back needs it, soft where it does not. The sensible one, still fun.',
    price: 89000, softness: 6.1, source: 'concept',
    hue: { main: '#b5e3c8', shade: '#82c49e', trim: '#171021' },
  },
];

const HUES = CONCEPT_PRODUCTS.map((p) => p.hue);

function kindFromCategory(category: string): BeddingKind {
  const c = category.toLowerCase();
  if (c.includes('duvet') || c.includes('comfort')) return 'duvet';
  if (c.includes('sheet')) return 'sheet';
  if (c.includes('topper') || c.includes('mattress')) return 'topper';
  return 'pillow';
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalize(raw: any, i: number): ClubProduct {
  const category = String(raw.category || 'Bedding');
  return {
    id: Number(raw.id),
    name: String(raw.title || raw.name || 'Deemachiz bedding'),
    category,
    kind: kindFromCategory(category),
    description: String(raw.description || ''),
    price: Number(raw.price || 0),
    imageUrl: raw.image_url || undefined,
    // Backend has no softness field yet — deterministic placeholder score.
    softness: 6 + ((Number(raw.id) * 7) % 35) / 10,
    hue: HUES[i % HUES.length],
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

export async function fetchProducts(): Promise<{ products: ClubProduct[]; source: 'api' | 'concept' }> {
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

export async function fetchProduct(id: number): Promise<ClubProduct | null> {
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
