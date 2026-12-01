/**
 * Feed de productos para Google Merchant Center (y catálogos de Meta/Pinterest,
 * que aceptan el mismo formato). Un ítem por cuadro y tamaño, agrupados con item_group_id.
 * Especificación: https://support.google.com/merchants/answer/7052112
 */
import type { APIRoute } from 'astro';
import { fetchAllProducts, fetchStore } from '@/lib/api';
import { CURRENCY, SITE_NAME, DEFAULT_DESCRIPTION, humanize, truncate } from '@/lib/seo';
import { mainImage, cld } from '@/lib/images';
import { validPrices, variantUrl } from '@/lib/schema';
import { escapeXml } from '@/lib/xml';

// Home & Garden > Decor > Artwork > Posters, Prints, & Visual Artwork
const GOOGLE_CATEGORY = '500044';

export const GET: APIRoute = async ({ site, url }) => {
  const origin = site?.origin ?? url.origin;
  let items = '';
  try {
    const [products, store] = await Promise.all([fetchAllProducts(), fetchStore()]);
    const prices = validPrices(store.prices);
    for (const p of products) {
      const image = mainImage(p.gallery);
      const extra = p.gallery.filter((g) => g && g !== image).slice(0, 10);
      const description = truncate(
        p.description || `Cuadro decorativo ${p.title}, ${humanize(p.category)} estilo ${humanize(p.style)}.`,
        5000,
      );
      for (const price of prices) {
        const tag = (name: string, value: string) => `      <g:${name}>${escapeXml(value)}</g:${name}>\n`;
        items +=
          '    <item>\n' +
          tag('id', `${p.id}-${price.size}`) +
          tag('item_group_id', String(p.id)) +
          tag('title', `Cuadro Decorativo ${p.title} ${price.size} cm`.slice(0, 150)) +
          tag('description', description) +
          tag('link', variantUrl(origin, p, price.size)) +
          tag('image_link', cld(image, 1200)) +
          extra.map((img) => tag('additional_image_link', cld(img, 1200))).join('') +
          tag('availability', 'in_stock') +
          tag('price', `${price.price} ${CURRENCY}`) +
          tag('condition', 'new') +
          tag('brand', SITE_NAME) +
          tag('identifier_exists', 'no') +
          tag('google_product_category', GOOGLE_CATEGORY) +
          tag('product_type', `Cuadros decorativos > ${humanize(p.category)} > ${humanize(p.style)}`) +
          tag('size', `${price.size} cm`) +
          tag('material', 'Lienzo') +
          '    </item>\n';
      }
    }
  } catch (e) {
    console.error('Error generando feed:', e);
    return new Response('Servicio no disponible temporalmente', { status: 503, headers: { 'Retry-After': '120' } });
  }

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">\n' +
    '  <channel>\n' +
    `    <title>${escapeXml(SITE_NAME)}</title>\n` +
    `    <link>${escapeXml(origin + '/')}</link>\n` +
    `    <description>${escapeXml(DEFAULT_DESCRIPTION)}</description>\n` +
    items +
    '  </channel>\n' +
    '</rss>\n';

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
