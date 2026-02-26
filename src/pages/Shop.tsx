import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useCurrency } from "@/providers/CurrencyProvider";
import { useAdminData } from "@/providers/AdminDataProvider";
import { getEffectivePriceUsd } from "@/lib/pricing";

const styles = ["Modern", "Scandinavian", "Contemporary", "Artisan", "Classic", "Minimalist", "Bohemian", "French Country"];
const priceRanges = [
  { min: 0, max: 100 },
  { min: 100, max: 250 },
  { min: 250, max: 500 },
  { min: 500, max: Infinity },
];

export default function Shop() {
  const { formatMoney } = useCurrency();
  const { products, categories } = useAdminData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeCategory = searchParams.get("category") || "";
  const [activeStyle, setActiveStyle] = useState("");
  const [activePriceRange, setActivePriceRange] = useState<number | null>(null);

  const priceRangeLabels = useMemo(() => {
    return priceRanges.map((range) => {
      if (range.max === Infinity) return `Over ${formatMoney(range.min)}`;
      if (range.min === 0) return `Under ${formatMoney(range.max)}`;
      return `${formatMoney(range.min)} – ${formatMoney(range.max)}`;
    });
  }, [formatMoney]);

  const filtered = useMemo(() => {
    let result = products;
    if (activeCategory) result = result.filter((p) => p.category === activeCategory);
    if (activeStyle) result = result.filter((p) => p.style === activeStyle);
    if (activePriceRange !== null) {
      const range = priceRanges[activePriceRange];
      result = result.filter((p) => {
        const price = getEffectivePriceUsd(p);
        return price >= range.min && price < range.max;
      });
    }
    return result;
  }, [activeCategory, activeStyle, activePriceRange, products]);

  const clearFilters = () => {
    setSearchParams({});
    setActiveStyle("");
    setActivePriceRange(null);
  };

  const hasFilters = activeCategory || activeStyle || activePriceRange !== null;

  return (
    <main className="container mx-auto px-4 py-8 lg:py-12">
      {/* Header */}
      <div className="mb-8 pt-20">
        <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
          Marketplace
        </p>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground">
          {activeCategory
            ? categories.find((c) => c.id === activeCategory)?.name || "Shop"
            : "All Products"}
        </h1>
      </div>

      <div className="lg:grid lg:grid-cols-[240px_1fr] gap-8">
        {/* Filters - Desktop */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Category
              </h3>
              <ul className="space-y-1.5">
                <li>
                  <button
                    onClick={() => setSearchParams({})}
                    className={`text-sm transition-colors ${!activeCategory ? "text-gold font-medium" : "text-foreground hover:text-gold"}`}
                  >
                    All Products
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => setSearchParams({ category: cat.id })}
                      className={`text-sm transition-colors ${activeCategory === cat.id ? "text-gold font-medium" : "text-foreground hover:text-gold"}`}
                    >
                      {cat.name} ({cat.count})
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Style
              </h3>
              <ul className="space-y-1.5">
                {styles.map((style) => (
                  <li key={style}>
                    <button
                      onClick={() => setActiveStyle(activeStyle === style ? "" : style)}
                      className={`text-sm transition-colors ${activeStyle === style ? "text-gold font-medium" : "text-foreground hover:text-gold"}`}
                    >
                      {style}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                Price
              </h3>
              <ul className="space-y-1.5">
                {priceRanges.map((range, i) => (
                  <li key={i}>
                    <button
                      onClick={() => setActivePriceRange(activePriceRange === i ? null : i)}
                      className={`text-sm transition-colors ${activePriceRange === i ? "text-gold font-medium" : "text-foreground hover:text-gold"}`}
                    >
                      {priceRangeLabels[i]}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              >
                <X size={12} /> Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* Mobile filter toggle */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 text-sm font-medium text-foreground border border-border rounded-sm px-4 py-2"
          >
            <SlidersHorizontal size={14} /> Filters
            {hasFilters && <span className="w-2 h-2 rounded-full bg-gold" />}
          </button>

          {filtersOpen && (
            <div className="mt-4 border border-border rounded-sm p-4 bg-background">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold">Filters</h3>
                <button
                  onClick={() => setFiltersOpen(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close filters"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                    Category
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSearchParams({});
                        setFiltersOpen(false);
                      }}
                      className={`text-xs px-3 py-1.5 border rounded-sm transition-colors ${
                        !activeCategory
                          ? "border-gold text-gold"
                          : "border-border text-foreground hover:border-gold"
                      }`}
                    >
                      All
                    </button>
                    {categories.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSearchParams({ category: cat.id });
                          setFiltersOpen(false);
                        }}
                        className={`text-xs px-3 py-1.5 border rounded-sm transition-colors ${
                          activeCategory === cat.id
                            ? "border-gold text-gold"
                            : "border-border text-foreground hover:border-gold"
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                    Style
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {styles.map((style) => (
                      <button
                        key={style}
                        onClick={() => setActiveStyle(activeStyle === style ? "" : style)}
                        className={`text-xs px-3 py-1.5 border rounded-sm transition-colors ${
                          activeStyle === style
                            ? "border-gold text-gold"
                            : "border-border text-foreground hover:border-gold"
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">
                    Price
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {priceRanges.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setActivePriceRange(activePriceRange === i ? null : i)}
                        className={`text-xs px-3 py-1.5 border rounded-sm transition-colors ${
                          activePriceRange === i
                            ? "border-gold text-gold"
                            : "border-border text-foreground hover:border-gold"
                        }`}
                      >
                        {priceRangeLabels[i]}
                      </button>
                    ))}
                  </div>
                </div>

                {hasFilters && (
                  <button
                    onClick={() => {
                      clearFilters();
                      setFiltersOpen(false);
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                  >
                    <X size={12} /> Clear all filters
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div>
          <p className="text-sm text-muted-foreground mb-6">
            {filtered.length} product{filtered.length !== 1 ? "s" : ""}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No products match your filters.</p>
              <button onClick={clearFilters} className="text-gold text-sm mt-2 hover:underline">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
