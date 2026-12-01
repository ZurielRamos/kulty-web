import type { Product } from '../types';
import { productAlt, productPath } from '../lib/seo';
import { cld, cldSrcSet, mainImage } from '../lib/images';

interface Props {
  title: string;
  subtitle?: string;
  products: Product[];
}

/** Fila horizontal de cuadros (tendencias, recomendaciones, sugerencias). */
export default function ProductRow({ title, subtitle, products }: Props) {
  if (products.length === 0) return null;
  return (
    <section aria-label={title}>
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      <ul className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-1">
        {products.map((product) => {
          const image = mainImage(product.gallery);
          return (
            <li key={product.id} className="snap-start shrink-0 w-36 md:w-48">
              <a href={productPath(product)} className="group block">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-gray-200">
                  <img
                    src={cld(image, 384)}
                    srcSet={cldSrcSet(image, 640)}
                    sizes="(min-width: 768px) 192px, 144px"
                    alt={productAlt(product)}
                    width={384}
                    height={512}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                </div>
                <p className="mt-1.5 text-xs text-gray-700 line-clamp-1">{product.title}</p>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
