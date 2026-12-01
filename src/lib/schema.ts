/** Builders de datos estructurados (schema.org / JSON-LD). */
import type { Product } from '../types';
import { CURRENCY, SITE_NAME, humanize, productAlt, productPath } from './seo';
import { mainImage } from './images';

export interface PriceItem {
  size: string;
  price: number;
}

const MADE_TO_ORDER = 'https://schema.org/MadeToOrder';

export function validPrices(prices: PriceItem[] | undefined): PriceItem[] {
  return (prices || []).filter((p) => p.price > 0);
}

/** URL de una variante de tamaño (la página preselecciona ?size=). */
export function variantUrl(origin: string, product: Product, size: string): string {
  return `${origin}${productPath(product)}?size=${encodeURIComponent(size)}`;
}

export function breadcrumb(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** Lista de productos de un listado (home, categoría, estilo). */
export function itemList(origin: string, products: Product[], startIndex = 0) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: startIndex + i + 1,
      url: `${origin}${productPath(p)}`,
      name: `Cuadro Decorativo ${p.title}`,
      image: mainImage(p.gallery),
    })),
  };
}

/**
 * Producto con una variante por tamaño (ProductGroup + hasVariant), que es lo que
 * Google usa para fichas de comerciante. Sin precios válidos se publica un Product simple.
 */
export function productSchema(origin: string, product: Product, prices: PriceItem[]) {
  const url = `${origin}${productPath(product)}`;
  const name = `Cuadro Decorativo ${product.title}`;
  const images = [mainImage(product.gallery), ...product.gallery].filter(
    (v, i, arr) => v && arr.indexOf(v) === i,
  );
  const common = {
    description: product.description || productAlt(product),
    image: images,
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: `Cuadros decorativos > ${humanize(product.category)}`,
    material: 'Lienzo',
  };
  const valid = validPrices(prices);

  if (valid.length === 0) {
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      '@id': `${url}#product`,
      name,
      url,
      sku: String(product.id),
      ...common,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    '@id': `${url}#product`,
    name,
    url,
    productGroupID: String(product.id),
    variesBy: ['https://schema.org/size'],
    ...common,
    hasVariant: valid.map((p) => ({
      '@type': 'Product',
      sku: `${product.id}-${p.size}`,
      name: `${name} ${p.size} cm`,
      size: `${p.size} cm`,
      image: images[0],
      offers: {
        '@type': 'Offer',
        url: variantUrl(origin, product, p.size),
        price: p.price,
        priceCurrency: CURRENCY,
        availability: MADE_TO_ORDER,
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': `${origin}/#organization` },
      },
    })),
  };
}
