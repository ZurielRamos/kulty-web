import { useState, useEffect } from 'react';
import HeroSection from './HeroSection';
import ProductGrid from './ProductGrid';
import SearchResults from './SearchResults';
import ForYou from './ForYou';
import ProductRow from './ProductRow';
import type { Product } from '../types';
import type { SearchSource } from '../lib/insights';

export interface CategoryLink {
  name: string;
  href: string;
}

interface Props {
  initialProducts: Product[];
  initialPage: number;
  totalPages: number;
  categoryLinks: CategoryLink[];
  /** Productos en tendencia (renderizados en el servidor). */
  trending: Product[];
  /** Búsquedas populares para los chips del buscador. */
  popularQueries: string[];
}

export default function HomePage({ initialProducts, initialPage, totalPages, categoryLinks, trending, popularQueries }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [searchSource, setSearchSource] = useState<SearchSource>('text');

  // Leer query de la URL al montar
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      setSearchQuery(q);
      setActiveSearch(q);
    }
    // Focus en el buscador si viene de "Buscar"
    if (params.has('focus')) {
      setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>('input[type="text"]');
        if (input) {
          input.focus();
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      // Limpiar el param de la URL
      params.delete('focus');
      const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
      window.history.replaceState({}, '', newUrl);
    }
  }, []);

  // Sincronizar URL con búsqueda
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (activeSearch) {
      params.set('q', activeSearch);
    } else {
      params.delete('q');
    }
    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  }, [activeSearch]);

  // Escuchar navegación atrás/adelante
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      if (q) {
        setSearchQuery(q);
        setActiveSearch(q);
      } else {
        setSearchQuery('');
        setActiveSearch('');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSearch = (query: string, source: SearchSource = 'text') => {
    if (!query.trim()) {
      setActiveSearch('');
      return;
    }
    const trimmed = query.trim();
    setSearchSource(source);
    setActiveSearch(trimmed);
    window.history.pushState({}, '', `?q=${encodeURIComponent(trimmed)}`);
  };

  const handleClear = () => {
    setSearchQuery('');
    setActiveSearch('');
    window.history.pushState({}, '', window.location.pathname);
  };

  return (
    <>
      {!activeSearch && (
        <HeroSection
          searchValue={searchQuery}
          onSearchChange={setSearchQuery}
          onSearch={handleSearch}
          popularQueries={popularQueries}
        />
      )}

      {activeSearch ? (
        <SearchResults query={activeSearch} source={searchSource} onClear={handleClear} />
      ) : (
        <>
          {categoryLinks.length > 0 && (
            <nav aria-label="Categorías" className="px-3 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">Explora por categoría</h2>
              <ul className="flex flex-wrap gap-2">
                {categoryLinks.map((c) => (
                  <li key={c.href}>
                    <a
                      href={c.href}
                      className="block px-3 py-1.5 bg-white border border-gray-200 hover:border-gray-900 rounded-lg text-sm text-gray-700 transition-colors"
                    >
                      {c.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <ForYou />
          {initialPage === 1 && trending.length >= 4 && (
            <div className="px-3 mb-6">
              <ProductRow title="Tendencias" subtitle="Lo más visto y pedido esta semana" products={trending} />
            </div>
          )}
          <div className="px-3">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Inspiración del día</h2>
          </div>
          <ProductGrid
            initialProducts={initialProducts}
            initialPage={initialPage}
            totalPages={totalPages}
            basePath="/"
          />
        </>
      )}
    </>
  );
}
