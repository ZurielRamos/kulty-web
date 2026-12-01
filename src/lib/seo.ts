export const SITE_NAME = 'Arteka Store';
export const SLOGAN = 'Cuadros que transforman tu espacio';
export const DEFAULT_TITLE = `${SITE_NAME} | ${SLOGAN}`;
export const DEFAULT_DESCRIPTION =
  'Cuadros decorativos para sala, habitación y oficina. Arte moderno, abstracto y de paisajes en varios tamaños. Elige tu favorito y pídelo por WhatsApp.';
export const DEFAULT_OG_IMAGE = '/og-default.jpg';
export const LOGO_PNG = '/logo-arteka-512.png';
export const LOCALE = 'es_CO';
export const CURRENCY = 'COP';
/** Productos por página en los listados renderizados en servidor. */
export const PAGE_SIZE = 20;

/** "Atardecer en el Río" + 12 → "atardecer-en-el-rio-12" */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function productSlug(product: { title: string; id: number }): string {
  const base = slugify(product.title);
  return base ? `${base}-${product.id}` : String(product.id);
}

export function productPath(product: { title: string; id: number }): string {
  return `/cuadro/${productSlug(product)}`;
}

/** Texto legible para valores como "pop_art" → "pop art". */
export function humanize(value: string): string {
  return value.replace(/_/g, ' ');
}

/** Texto alternativo descriptivo para las imágenes del producto. */
export function productAlt(
  product: { title: string; category: string; style: string; altText?: string | null },
  variant: 'mockup' | 'art' = 'mockup',
): string {
  if (product.altText) return product.altText;
  const base = `Cuadro decorativo ${product.title}, ${humanize(product.category)} estilo ${humanize(product.style)}`;
  return variant === 'mockup' ? `${base}, colgado en una pared` : base;
}

/** Recorta un texto para meta description sin cortar palabras. */
export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(' ', max - 1)).replace(/[.,;:]$/, '') + '…';
}

/** Serializa JSON-LD escapando "<" para que no se pueda cerrar el <script>. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
