'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, X, ArrowLeft, SearchX } from 'lucide-react';
import { ProductCard, ProductCardSkeleton } from '../../components/ProductCard';
import { fetchProducts } from '../../lib/api';
import { useLang } from '../../context/LanguageContext';

const RECENT_KEY = 'morve_recent_searches';

function readRecent() {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveRecent(term) {
  if (typeof window === 'undefined' || !term.trim()) return;
  const list = readRecent().filter((x) => x.toLowerCase() !== term.toLowerCase());
  list.unshift(term.trim());
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8)));
}

function SearchContent() {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(!!initialQuery);
  const [recent, setRecent] = useState(() => readRecent());
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults((prev) => (prev.length ? [] : prev));
      setSearched(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const result = await fetchProducts({ search: query.trim() });
      setResults(result.data || []);
      setLoading(false);
      setSearched(true);
    }, 350);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const runSearch = (term) => {
    setQuery(term);
    saveRecent(term);
    setRecent(readRecent());
  };

  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY);
    setRecent([]);
  };

  const popularTerms = ['худи', 'кроссовки', 'футболка', 'кепка', 'штаны'];

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Search bar */}
      <div className="sticky top-0 z-30 bg-[var(--background)]/95 backdrop-blur-md border-b border-[var(--border)] px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <button
            onClick={() => router.back()}
            className="md:hidden p-2 -ml-2 rounded-full hover:bg-[var(--muted)] transition-colors shrink-0"
            aria-label="Назад"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--muted-foreground)]" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) saveRecent(query);
              }}
              type="text"
              inputMode="search"
              placeholder={t.nav.search + '...'}
              className="w-full pl-11 pr-10 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:border-[var(--gold)] transition-colors"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[var(--muted)] transition-colors"
                aria-label="Очистить"
              >
                <X className="w-4 h-4 text-[var(--muted-foreground)]" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {!searched && !loading && (
          <div className="space-y-8">
            {recent.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">
                    История поиска
                  </h2>
                  <button onClick={clearRecent} className="text-xs text-[var(--gold)] hover:underline">
                    Очистить
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recent.map((term) => (
                    <button
                      key={term}
                      onClick={() => runSearch(term)}
                      className="px-3.5 py-2 rounded-full text-sm bg-[var(--card)] border border-[var(--border)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <h2 className="text-sm font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
                Популярные запросы
              </h2>
              <div className="flex flex-wrap gap-2">
                {popularTerms.map((term) => (
                  <button
                    key={term}
                    onClick={() => runSearch(term)}
                    className="px-3.5 py-2 rounded-full text-sm bg-[var(--card)] border border-[var(--border)] hover:border-[var(--gold)] hover:text-[var(--gold)] transition-colors capitalize"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-20">
            <SearchX className="w-12 h-12 text-[var(--muted-foreground)] mb-4" />
            <p className="text-lg font-medium mb-1">Ничего не найдено</p>
            <p className="text-sm text-[var(--muted-foreground)]">
              Попробуйте изменить запрос или посмотрите каталог целиком
            </p>
          </div>
        )}

        <AnimatePresence>
          {!loading && results.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"
            >
              {results.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen bg-[var(--background)]" />}
    >
      <SearchContent />
    </Suspense>
  );
}
