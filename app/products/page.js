"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { ProductCard, ProductCardSkeleton } from "../../components/ProductCard";
import { fetchProducts, fetchCategories } from "../../lib/api";
import { cn } from "../../lib/utils";
import { useLang } from "../../context/LanguageContext";

function ProductsContent() {
  const { t } = useLang();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "all";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [showFilters, setShowFilters] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);

  const sortOptions = [
    { value: "default", label: t.products.featured },
    { value: "price-low", label: t.products.price_low },
    { value: "price-high", label: t.products.price_high },
    { value: "rating", label: t.products.highest_rated },
    { value: "newest", label: t.products.newest },
  ];

  const priceRanges = t.products.price_ranges;

  useEffect(() => {
    const loadCategories = async () => {
      const cats = await fetchCategories();
      setCategories(cats);
    };
    loadCategories();
  }, []);

  useEffect(() => {
    const categoryFromUrl = searchParams.get("category");
    if (categoryFromUrl) setSelectedCategory(categoryFromUrl);
  }, [searchParams]);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      const [minPrice, maxPrice] = selectedPriceRange.split("-");
      const params = {
        ...(selectedCategory !== "all" && { category: selectedCategory }),
        ...(selectedPriceRange !== "all" && {
          minPrice,
          maxPrice: maxPrice !== "999999999" ? maxPrice : undefined,
        }),
        sort: sortBy,
      };
      const result = await fetchProducts(params);
      setProducts(result.data);
      setLoading(false);
    };
    loadProducts();
  }, [selectedCategory, selectedPriceRange, sortBy]);

  const clearFilters = () => {
    setSelectedCategory("all");
    setSelectedPriceRange("all");
    setSortBy("default");
  };

  const hasActiveFilters = selectedCategory !== "all" || selectedPriceRange !== "all";

  return (
    <div className="min-h-screen bg-[var(--background)] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t.products.title}</h1>
          <p className="text-[var(--muted-foreground)]">{t.products.desc}</p>
        </motion.div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="md:hidden shrink-0">
              <SlidersHorizontal className="w-4 h-4 mr-1.5" />
              {t.products.categories}
            </Button>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="shrink-0">
                <X className="w-4 h-4 mr-1" />
                {t.products.clear_filters}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <span className="text-sm text-[var(--muted-foreground)] shrink-0">
              {loading ? "..." : `${products.length}`}
            </span>
            <div className="relative">
              <button onClick={() => setIsSortOpen(!isSortOpen)}
                className="flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2.5 text-sm rounded-lg border border-[var(--border)] hover:bg-[var(--muted)] transition-colors whitespace-nowrap">
                {sortOptions.find((opt) => opt.value === sortBy)?.label}
                <ChevronDown className={cn("w-4 h-4 transition-transform shrink-0", isSortOpen && "rotate-180")} />
              </button>
              {isSortOpen && (
                <div className="absolute right-0 mt-2 w-52 sm:w-56 max-w-[calc(100vw-2rem)] py-2 bg-[var(--card)] border border-[var(--border)] rounded-lg shadow-xl z-20">
                  {sortOptions.map((option) => (
                    <button key={option.value}
                      onClick={() => { setSortBy(option.value); setIsSortOpen(false); }}
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-[var(--muted)] hover:text-[var(--gold)] transition-colors">
                      {option.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
          <aside className={cn("w-full md:w-64 flex-shrink-0", showFilters ? "block" : "hidden md:block")}>
            <div className="md:sticky md:top-24 space-y-6 md:space-y-8 p-4 md:p-0 rounded-xl md:rounded-none bg-[var(--card)] md:bg-transparent border md:border-0 border-[var(--border)]">
              <div>
                <h3 className="font-semibold mb-4">{t.products.categories}</h3>
                <div className="space-y-2">
                  <button onClick={() => setSelectedCategory("all")}
                    className={cn("block w-full text-left px-4 py-2.5 rounded-lg transition-colors",
                      selectedCategory === "all" ? "bg-[var(--gold)] text-white font-medium" : "hover:bg-[var(--muted)]")}>
                    {t.products.all_products}
                  </button>
                  {categories.map((cat) => (
                    <button key={cat.id} onClick={() => setSelectedCategory(cat.slug)}
                      className={cn("block w-full text-left px-4 py-2.5 rounded-lg transition-colors capitalize",
                        selectedCategory === cat.slug ? "bg-[var(--gold)] text-white font-medium" : "hover:bg-[var(--muted)]")}>
                      {t.nav[cat.slug] || cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-4">{t.products.price_range}</h3>
                <div className="space-y-2">
                  {priceRanges.map((range) => (
                    <button key={range.value} onClick={() => setSelectedPriceRange(range.value)}
                      className={cn("block w-full text-left px-4 py-2.5 rounded-lg transition-colors",
                        selectedPriceRange === range.value ? "bg-[var(--gold)] text-white font-medium" : "hover:bg-[var(--muted)]")}>
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-xl text-[var(--muted-foreground)] mb-4">{t.products.no_products}</p>
                <Button onClick={clearFilters}>{t.products.clear_filters}</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[var(--background)] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {[...Array(6)].map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  );
}