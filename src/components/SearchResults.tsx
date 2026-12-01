import { useEffect, useRef, useState, useCallback } from 'react';
import { API_URL } from '../config';
import type { Product } from '../types';
import { productAlt, productPath } from '../lib/seo';
import { cld, cldSrcSet, mainImage } from '../lib/images';
import { getVisitorId, trackProductEvent, type SearchSource } from '../lib/insights';
import ProductRow from './ProductRow';

interface BentoItem {
  gridClasses: string;
}

const BENTO_PATTERN: BentoItem[] = [
  { gridClasses: 'col-span-2 row-span-2' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-1 row-span-2' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-1 row-span-2' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-2 row-span-2' },
  { gridClasses: 'col-span-1 row-span-1' },
  { gridClasses: 'col-span-1 row-span-1' },
];

const SKELETON_COUNT = 12;
const PAGE_LIMIT = 20;

interface SearchResponse {
  data: Product[];
  total: number;
  suggestions: Product[];
}

interface Props {
  query: string;
  source: SearchSource;
  onClear: () => void;
}

function searchUrl(query: string, offset: number, source: SearchSource) {
  const qs = new URLSearchParams({ q: query, limit: String(PAGE_LIMIT), offset: String(offset), source });
  const visitorId = getVisitorId();
  if (visitorId) qs.set('visitorId', visitorId);
  return `${API_URL}/api/search?${qs}`;
}

export default function SearchResults({ query, source, onClear }: Props) {
  const [results, setResults] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const hasMore = results.length < total;

  // Carga inicial
  useEffect(() => {
    setInitialLoading(true);
    setResults([]);
    setTotal(0);
    setSuggestions([]);
    setError(false);
    const controller = new AbortController();

    (async () => {
      try {
        const res = await fetch(searchUrl(query, 0, source), { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const json: SearchResponse = await res.json();
        setResults(json.data);
        setTotal(json.total);
        setSuggestions(json.suggestions);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.error('Search error:', err);
        setError(true);
      } finally {
        if (!controller.signal.aborted) setInitialLoading(false);
      }
    })();

    return () => controller.abort();
  }, [query, source]);

  // Scroll infinito: el backend guarda el ranking de la búsqueda unos minutos
  const fetchMore = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const res = await fetch(searchUrl(query, results.length, source));
      if (res.ok) {
        const json: SearchResponse = await res.json();
        setResults((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...json.data.filter((p) => !seen.has(p.id))];
        });
        if (json.data.length === 0) setTotal(results.length);
      }
    } catch (err) {
      console.error('Error fetching more:', err);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [query, source, results.length]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingRef.current && hasMore && !initialLoading) fetchMore();
      },
      { rootMargin: '300px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchMore, hasMore, initialLoading]);

  return (
    <div className="px-3 pt-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onClear}
            aria-label="Cerrar búsqueda"
            className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <p className="text-sm text-gray-500">
            Resultados para <span className="font-medium text-gray-900">"{query}"</span>
          </p>
        </div>
        {!initialLoading && total > 0 && (
          <span className="text-xs text-gray-400">
            {total} {total === 1 ? 'resultado' : 'resultados'}
          </span>
        )}
      </div>

      {/* Skeleton inicial */}
      {initialLoading && (
        <div
          className="grid grid-cols-2 md:grid-cols-4 auto-rows-[180px] md:auto-rows-[240px] gap-2 md:gap-3"
          style={{ gridAutoFlow: 'dense' }}
        >
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <div
              key={i}
              className={`rounded-xl bg-gray-200 animate-pulse ${BENTO_PATTERN[i % BENTO_PATTERN.length].gridClasses}`}
            />
          ))}
        </div>
      )}

      {/* Sin resultados */}
      {!initialLoading && results.length === 0 && (
        <div className="py-8">
          <div className="text-center">
            <p className="text-base font-medium text-gray-900">
              {error ? 'No pudimos completar la búsqueda' : `No encontramos cuadros para "${query}"`}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {error ? 'Intenta de nuevo en unos segundos.' : 'Prueba con otras palabras, un color, un estilo o el lugar donde lo vas a colgar.'}
            </p>
          </div>
          {suggestions.length > 0 && (
            <div className="mt-8">
              <ProductRow title="Quizás te gusten" products={suggestions} />
            </div>
          )}
        </div>
      )}

      {/* Resultados */}
      {!initialLoading && results.length > 0 && (
        <div
          className="grid grid-cols-2 md:grid-cols-4 auto-rows-[180px] md:auto-rows-[240px] gap-2 md:gap-3"
          style={{ gridAutoFlow: 'dense' }}
        >
          {results.map((product, index) => {
            const item = BENTO_PATTERN[index % BENTO_PATTERN.length];
            const image = mainImage(product.gallery);
            return (
              <a
                key={product.id}
                href={productPath(product)}
                data-astro-reload
                onClick={() => trackProductEvent(product.id, 'search_click', query)}
                className={`group relative block rounded-xl overflow-hidden bg-gray-200 ${item.gridClasses}`}
              >
                <img
                  src={cld(image, 480)}
                  srcSet={cldSrcSet(image, 960)}
                  sizes="(min-width: 768px) 25vw, 50vw"
                  alt={productAlt(product)}
                  loading={index < 4 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  style={{ viewTransitionName: `product-${product.id}` }}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
              </a>
            );
          })}
        </div>
      )}

      {/* Sentinel + skeleton al cargar más */}
      {hasMore && !initialLoading && <div ref={sentinelRef} className="h-1" />}
      {loading && (
        <div
          className="grid grid-cols-2 md:grid-cols-4 auto-rows-[180px] md:auto-rows-[240px] gap-2 md:gap-3 mt-2"
          style={{ gridAutoFlow: 'dense' }}
        >
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <div
              key={`skel-${i}`}
              className={`rounded-xl bg-gray-200 animate-pulse ${BENTO_PATTERN[i % BENTO_PATTERN.length].gridClasses}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
