import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-living-room.jpg";
import { useAdminData } from "@/providers/AdminDataProvider";
import ProductCard from "@/components/ProductCard";

export default function Index() {
  const { products, articles, banners, categories, settings } = useAdminData();
  const featuredProducts = products.slice(0, 4);

  const heroBanner = banners.find((b) => b.active && b.placement === "home") ?? null;
  const heroImg = heroBanner?.image || heroImage;
  const heroTitle = heroBanner?.title || "Design Your";
  const heroSubtitle = heroBanner?.subtitle || "Perfect Space";
  const heroCtaLabel = heroBanner?.buttonLabel || "Explore Collection";
  const heroHref = heroBanner?.href || "/shop";

  return (
    <main>
      {/* Hero */}
      <section className="relative h-[70vh] lg:h-[85vh] overflow-hidden">
        <img
          src={heroImg}
          alt={heroTitle}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-gradient" />
        {/* White fade at the top for navbar visibility */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/40 via-white/10 to-transparent z-10" />
        <div className="relative h-full container mx-auto px-4 flex items-end pb-16 lg:pb-24">
          <div className="max-w-xl animate-fade-in">
            <p className="text-xs uppercase tracking-[0.3em] text-gold mb-3 font-body font-semibold">
              Curated Living
            </p>
            <h1 className="text-4xl lg:text-6xl font-display font-bold text-accent-foreground leading-tight mb-4">
              {heroTitle}
              <br />
              {heroSubtitle}
            </h1>
            <p className="text-sm lg:text-base text-accent-foreground/70 mb-8 max-w-md font-body">
              {settings.siteDescription}
            </p>
            <Link
              to={heroHref}
              className="inline-flex items-center gap-2 bg-gold text-accent-foreground px-8 py-3 text-sm font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity rounded-sm"
            >
              {heroCtaLabel}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
              Browse
            </p>
            <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground hover:text-gold transition-colors"
          >
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/shop?category=${cat.id}`}
              className="group relative aspect-[4/5] rounded-sm overflow-hidden"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/40 transition-colors" />
              <div className="relative h-full flex flex-col items-center justify-end pb-4 text-center">
                <h3 className="text-sm font-semibold text-accent-foreground uppercase tracking-wide">
                  {cat.name}
                </h3>
                <p className="text-xs text-accent-foreground/60 mt-0.5">{cat.count} items</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-warm">
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
                Curated
              </p>
              <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
                Featured Products
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground hover:text-gold transition-colors"
            >
              Shop All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Colour Guide Banner */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
              New Feature
            </p>
            <h2 className="text-2xl lg:text-4xl font-display font-bold text-foreground mb-4">
              Digital Colour &<br />Aesthetics Guide
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              Explore curated colour palettes designed for every room, mood, and
              style. Get product recommendations matched to your palette.
            </p>
            <Link
              to="/palettes"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 text-sm font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity rounded-sm"
            >
              Explore Palettes
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["#F5F0EB", "#D4A574", "#8B7355", "#4B5563", "#5C6B4F", "#2C2C2C"].map(
              (color) => (
                <div
                  key={color}
                  className="aspect-square rounded-sm"
                  style={{ backgroundColor: color }}
                />
              )
            )}
          </div>
        </div>
      </section>

      {/* Trends */}
      <section className="bg-warm">
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
                Read
              </p>
              <h2 className="text-2xl lg:text-3xl font-display font-bold text-foreground">
                Trends & Innovation
              </h2>
            </div>
            <Link
              to="/trends"
              className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground hover:text-gold transition-colors"
            >
              All Articles <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link
                key={article.id}
                to={`/trends/${article.id}`}
                className="group block"
              >
                <div className="aspect-[4/3] rounded-sm overflow-hidden mb-3">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <p className="text-xs text-gold uppercase tracking-wide mb-1 font-semibold">
                  {article.category}
                </p>
                <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-gold transition-colors mb-1">
                  {article.title}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {article.excerpt}
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  {article.date} · {article.readTime}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
