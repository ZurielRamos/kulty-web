import { useEffect, useState } from 'react';
import { API_URL } from '../config';
import type { Product } from '../types';
import { getVisitorId } from '../lib/insights';
import ProductRow from './ProductRow';

/**
 * "Para ti": recomendaciones según las búsquedas y los cuadros que el visitante
 * vio, guardó o pidió. No muestra nada si todavía no hay historial.
 */
export default function ForYou() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const visitorId = getVisitorId();
    if (!visitorId) return;
    const controller = new AbortController();
    fetch(`${API_URL}/api/insights/recommendations?visitorId=${visitorId}&limit=12`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Product[]) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => undefined);
    return () => controller.abort();
  }, []);

  if (products.length < 4) return null;
  return (
    <div className="px-3 mb-6">
      <ProductRow title="Para ti" subtitle="Según lo que has buscado y visto" products={products} />
    </div>
  );
}
