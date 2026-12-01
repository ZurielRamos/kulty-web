/**
 * Transformaciones de Cloudinary para servir imágenes del tamaño justo
 * y en el mejor formato que acepte el navegador (AVIF/WebP).
 * Las URLs que no son de Cloudinary se devuelven sin cambios.
 */
const UPLOAD_SEGMENT = '/image/upload/';
const WIDTHS = [320, 480, 640, 960, 1280];

export function cld(url: string | undefined | null, width: number): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes(UPLOAD_SEGMENT)) return url;
  return url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}f_auto,q_auto,c_limit,w_${width}/`);
}

export function cldSrcSet(url: string | undefined | null, maxWidth = 1280): string | undefined {
  if (!url || !url.includes('res.cloudinary.com')) return undefined;
  return WIDTHS.filter((w) => w <= maxWidth)
    .map((w) => `${cld(url, w)} ${w}w`)
    .join(', ');
}

/** Imagen principal de un producto (el mockup si existe, si no el arte). */
export function mainImage(gallery: string[]): string {
  return gallery[1] || gallery[0] || '';
}
