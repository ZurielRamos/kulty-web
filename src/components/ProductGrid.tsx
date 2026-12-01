import { useEffect, useRef, useState, useCallback } from 'react';
import { API_URL } from '../config';
import type { PaginatedResponse, Product } from '../types';
import { PAGE_SIZE, productAlt, productPath } from '../lib/seo';
import { cld, cldSrcSet, mainImage } from '../lib/images';
import FavoriteButton from './FavoriteButton';

interface BentoItem {
  gridClasses: string;
  sizes: string;
}

const BIG = { gridClasses: 'col-span-2 row-span-2', sizes: '(min-width: 768px) 50vw, 100vw' };
const TALL = { gridClasses: 'col-span-1 row-span-2', sizes: '(min-width: 768px) 25vw, 50vw' };
const ONE = { gridClasses: 'col-span-1 row-span-1', sizes: '(min-width: 768px) 25vw, 50vw' };

const BENTO_PATTERN: BentoItem[] = [BIG, ONE, TALL, ONE, ONE, ONE, TALL, ONE, ONE, BIG, ONE, ONE];

const SKELETON_COUNT = 12;
/** Imágenes que se cargan sin lazy-loading (las que suelen verse al entrar). */
const EAGER_COUNT = 4;

interface Props {
  /** Productos renderizados en el servidor. */
  initialProducts: Product[];
  /** Página que corresponde a initialProducts (1 si no hay ?page=). */
  initialPage: number;
  totalPages: number;
  category?: string;
  style?: string;
  /** Ruta del listado, para el enlace "Ver más" (ej. "/" o "/cuadros/abstracto"). */
  basePath: string;
}

// Cache en memoria por listado: conserva productos y scroll entre navegaciones con View Transitions
const memoryCache = new Map<string, { products: Product[]; page: number; hasMore: boolean; scrollY: number }>();

export default function ProductGrid({
  initialProducts,
  initialPage,
  totalPages,
  category,
  style,
  basePath,
}: Props) {
  const cacheKey = `${basePath}|${category ?? ''}|${style ?? ''}|${initialPage}`;
  const cached = typeof window !== 'undefined' ? memoryCache.get(cacheKey) : undefined;

  const [products, setProducts] = useState<Product[]>(cached?.products ?? initialProducts);
  const [hasMore, setHasMore] = useState(cached?.hasMore ?? initialPage < totalPages);
  const [loading, setLoading] = useState(false);

  const pageRef = useRef(cached?.page ?? initialPage);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLAnchorElement>(null);

  // Restaurar scroll si venimos del cache
  useEffect(() => {
    if (cached && cached.scrollY > 0) {
      setTimeout(() => window.scrollTo(0, cached.scrollY), 50);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Guardar estado antes de navegar
  useEffect(() => {
    const saveState = () => {
      memoryCache.set(cacheKey, { products, page: pageRef.current, hasMore, scrollY: window.scrollY });
    };
    document.addEventListener('astro:before-preparation', saveState);
    window.addEventListener('beforeunload', saveState);
    return () => {
      document.removeEventListener('astro:before-preparation', saveState);
      window.removeEventListener('beforeunload', saveState);
    };
  }, [products, hasMore, cacheKey]);

  const fetchNextPage = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    const nextPage = pageRef.current + 1;
    const qs = new URLSearchParams({ page: String(nextPage), limit: String(PAGE_SIZE) });
    if (category) qs.set('category', category);
    if (style) qs.set('style', style);
    try {
      const res = await fetch(`${API_URL}/api/products?${qs}`);
      const json: PaginatedResponse = await res.json();
      if (json.data.length === 0) {
        setHasMore(false);
      } else {
        setProducts((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...json.data.filter((p) => !seen.has(p.id))];
        });
        pageRef.current = nextPage;
        setHasMore(nextPage < json.totalPages);
      }
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [category, style]);

  // Scroll infinito
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingRef.current && hasMore) fetchNextPage();
      },
      { rootMargin: '300px' },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, hasMore]);

  if (products.length === 0) {
    return (
      <div className="px-3 py-12 text-center text-sm text-gray-500">
        Aún no hay cuadros en esta sección.
      </div>
    );
  }

  return (
    <div className="px-3">
      <div
        className="grid grid-cols-2 md:grid-cols-4 auto-rows-[180px] md:auto-rows-[240px] gap-2 md:gap-3"
        style={{ gridAutoFlow: 'dense' }}
      >
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            item={BENTO_PATTERN[index % BENTO_PATTERN.length]}
            eager={index < EAGER_COUNT}
          />
        ))}
      </div>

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

      {/* Enlace real a la siguiente página: lo siguen los buscadores y sirve como
          sentinel del scroll infinito cuando hay JavaScript. */}
      {hasMore && (
        <a
          ref={sentinelRef}
          href={`${basePath}?page=${pageRef.current + 1}`}
          onClick={(e) => {
            e.preventDefault();
            fetchNextPage();
          }}
          className="mt-4 mb-6 block w-full rounded-xl border border-gray-200 bg-white py-3 text-center text-sm font-medium text-gray-700 hover:border-gray-300"
        >
          {loading ? 'Cargando…' : 'Ver más cuadros'}
        </a>
      )}
    </div>
  );
}

function ProductCard({ product, item, eager }: { product: Product; item: BentoItem; eager: boolean }) {
  const image = mainImage(product.gallery);
  return (
    <a
      href={productPath(product)}
      className={`group relative block rounded-xl overflow-hidden bg-gray-200 ${item.gridClasses}`}
    >
      <img
        src={cld(image, 640)}
        srcSet={cldSrcSet(image)}
        sizes={item.sizes}
        alt={productAlt(product)}
        width={640}
        height={800}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        style={{ viewTransitionName: `product-${product.id}` }}
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <FavoriteButton productId={product.id} />
      </div>
    </a>
  );
}
