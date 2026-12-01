/**
 * Identificador anónimo del navegador y registro de interacciones con productos.
 * No guarda datos personales: solo un UUID aleatorio en localStorage.
 */
import { API_URL } from '../config';

const VISITOR_KEY = 'arteka_visitor';
export type ProductEventType = 'view' | 'search_click' | 'favorite' | 'whatsapp';
export type SearchSource = 'text' | 'voice' | 'chip';

function randomUUID(): string {
  const c: Crypto = crypto;
  if (typeof c.randomUUID === 'function') return c.randomUUID();
  // Respaldo para navegadores sin crypto.randomUUID (UUID v4)
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** UUID del visitante, o null en el servidor o si localStorage no está disponible. */
export function getVisitorId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** Registra una interacción. Nunca lanza error ni bloquea la navegación. */
export function trackProductEvent(productId: number, type: ProductEventType, query?: string) {
  const visitorId = getVisitorId();
  if (!visitorId) return;
  try {
    void fetch(`${API_URL}/api/insights/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, type, visitorId, ...(query ? { query: query.slice(0, 200) } : {}) }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {}
}
