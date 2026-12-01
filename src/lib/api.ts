/** Llamadas a la API usadas desde el servidor (páginas Astro, sitemap, feed). */
import { API_URL } from '../config';
import type { PaginatedResponse, Product } from '../types';
import { PAGE_SIZE } from './seo';
import { CATEGORIES, STYLES, type Taxon } from './taxonomy';

export interface StoreInfo {
  phone?: string;
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  prices?: { size: string; price: number }[];
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) throw new ApiError(res.status, `${path} → ${res.status}`);
  return res.json();
}

export function fetchProductsPage(
  page: number,
  filters: { category?: string; style?: string } = {},
  limit = PAGE_SIZE,
): Promise<PaginatedResponse> {
  const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (filters.category) qs.set('category', filters.category);
  if (filters.style) qs.set('style', filters.style);
  return getJson(`/api/products?${qs}`);
}

/** Devuelve el producto, `null` si la API responde 404, o lanza ApiError en otros fallos. */
export async function fetchProduct(id: number): Promise<Product | null> {
  try {
    return await getJson<Product>(`/api/products/${id}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function fetchRelated(product: Product, limit = PAGE_SIZE): Promise<Product[]> {
  try {
    const similar = await getJson<Product[]>(`/api/products/similar/${product.id}?limit=${limit}&offset=0`);
    if (similar.length > 0) return similar;
  } catch {}
  try {
    const page = await fetchProductsPage(1, { category: product.category }, limit);
    return page.data.filter((p) => p.id !== product.id);
  } catch {
    return [];
  }
}

export async function fetchStore(): Promise<StoreInfo> {
  try {
    return await getJson<StoreInfo>('/api/store');
  } catch {
    return {};
  }
}

/** Recorre todas las páginas de productos (para sitemap y feed). */
export async function fetchAllProducts(maxPages = 200): Promise<Product[]> {
  const all: Product[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const res = await fetchProductsPage(page, {}, 50);
    all.push(...res.data);
    if (page >= res.totalPages) break;
  }
  return all;
}

// Conteo de productos por categoría/estilo, cacheado 10 minutos en memoria.
let countsCache: { at: number; counts: Map<Taxon, number> } | null = null;
const COUNTS_TTL = 10 * 60 * 1000;

export async function fetchTaxonCounts(): Promise<Map<Taxon, number>> {
  if (countsCache && Date.now() - countsCache.at < COUNTS_TTL) return countsCache.counts;
  const facets = await getJson<{ categories: Record<string, number>; styles: Record<string, number> }>(
    '/api/products/facets',
  ).catch(() => ({ categories: {} as Record<string, number>, styles: {} as Record<string, number> }));
  const counts = new Map<Taxon, number>([
    ...CATEGORIES.map((t) => [t, facets.categories[t.value] ?? 0] as [Taxon, number]),
    ...STYLES.map((t) => [t, facets.styles[t.value] ?? 0] as [Taxon, number]),
  ]);
  countsCache = { at: Date.now(), counts };
  return counts;
}

/** Lee ?page= de la URL. Devuelve null si el valor no es válido. */
export function parsePage(url: URL): number | null {
  const raw = url.searchParams.get('page');
  if (raw === null) return 1;
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return n >= 1 ? n : null;
}

/** Productos en tendencia (vacío si la API falla o no hay datos). */
export async function fetchTrending(limit = 12): Promise<Product[]> {
  try {
    return await getJson<Product[]>(`/api/insights/trending?limit=${limit}`);
  } catch {
    return [];
  }
}

/** Búsquedas populares recientes (solo el texto). */
export async function fetchPopularQueries(limit = 8): Promise<string[]> {
  try {
    const rows = await getJson<{ query: string }[]>(`/api/insights/popular-queries?limit=${limit}`);
    return rows.map((r) => r.query);
  } catch {
    return [];
  }
}
