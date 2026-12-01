import type { APIRoute } from 'astro';
import { fetchAllProducts, fetchTaxonCounts } from '@/lib/api';
import { productPath } from '@/lib/seo';
import { taxonPath } from '@/lib/taxonomy';
import { mainImage } from '@/lib/images';
import { escapeXml } from '@/lib/xml';

interface Entry {
  loc: string;
  lastmod?: string;
  images?: string[];
}

export const GET: APIRoute = async ({ site, url }) => {
  const origin = site?.origin ?? url.origin;
  const entries: Entry[] = [{ loc: `${origin}/` }];

  try {
    const [products, counts] = await Promise.all([fetchAllProducts(), fetchTaxonCounts()]);
    for (const [taxon, count] of counts) {
      if (count > 0) entries.push({ loc: `${origin}${taxonPath(taxon)}` });
    }
    for (const p of products) {
      const updated = (p as { updatedAt?: string }).updatedAt || p.createdAt;
      entries.push({
        loc: `${origin}${productPath(p)}`,
        lastmod: updated ? new Date(updated).toISOString() : undefined,
        images: [mainImage(p.gallery), ...p.gallery].filter((v, i, a) => v && a.indexOf(v) === i),
      });
    }
  } catch (e) {
    console.error('Error generando sitemap:', e);
    return new Response('Servicio no disponible temporalmente', { status: 503, headers: { 'Retry-After': '120' } });
  }

  const body =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    entries
      .map((e) => {
        const lastmod = e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : '';
        const images = (e.images || [])
          .map((img) => `<image:image><image:loc>${escapeXml(img)}</image:loc></image:image>`)
          .join('');
        return `  <url><loc>${escapeXml(e.loc)}</loc>${lastmod}${images}</url>`;
      })
      .join('\n') +
    '\n</urlset>\n';

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
