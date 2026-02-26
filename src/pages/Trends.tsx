import { useState, useEffect, useCallback, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock, ChevronLeft, ChevronRight, TrendingUp, Lightbulb, Newspaper, FlaskConical } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useAdminData } from "@/providers/AdminDataProvider";

/* ------------------------------------------------------------------ */
/*  Hero Carousel                                                      */
/* ------------------------------------------------------------------ */
function HeroCarousel({ articles, settings, banners }: { articles: (ReturnType<typeof useAdminData>)["articles"]; settings: ReturnType<typeof useAdminData>["settings"]; banners: (ReturnType<typeof useAdminData>)["banners"] }) {
  const [idx, setIdx] = useState(0);

  // Combine featured articles and "trends" placement banners
  const featuredArticles = articles.filter(a => a.featured).map(a => ({
    id: a.id,
    title: a.title,
    subtitle: a.excerpt,
    image: a.image,
    category: a.category,
    link: `/trends/${a.id}`,
    cta: "Read Article",
    readTime: a.readTime
  }));

  const trendsBanners = banners.filter(b => b.active && b.placement === "trends").map(b => ({
    id: b.id,
    title: b.title,
    subtitle: b.subtitle,
    image: b.image,
    category: "Featured",
    link: b.href,
    cta: b.buttonLabel,
    readTime: null
  }));

  const featured = [...featuredArticles, ...trendsBanners];

  const next = useCallback(() => setIdx((i) => (i + 1) % featured.length), [featured.length]);
  const prev = useCallback(() => setIdx((i) => (i - 1 + featured.length) % featured.length), [featured.length]);

  useEffect(() => {
    if (featured.length <= 1) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next, featured.length]);

  if (featured.length === 0) {
    if (settings.trendsHeroImage) {
      return (
        <section className="relative h-[55vh] lg:h-[70vh] overflow-hidden bg-black">
          <img src={settings.trendsHeroImage} alt="Trends Hero" className="absolute inset-0 w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
          <div className="relative h-full max-w-6xl mx-auto px-6 flex flex-col justify-end pb-14 lg:pb-20">
            <h2 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-3 font-sans">
              {settings.trendsHeroTitle}
            </h2>
            <p className="text-sm lg:text-base text-white/70 mb-5 line-clamp-2 font-sans">
              {settings.trendsHeroSubtitle}
            </p>
          </div>
        </section>
      );
    }
    return null;
  }
  const current = featured[idx];

  return (
    <section className="relative h-[55vh] lg:h-[70vh] overflow-hidden bg-black">
      {/* Background image with overlay */}
      <img
        key={current.id}
        src={current.image}
        alt={current.title}
        className="absolute inset-0 w-full h-full object-cover opacity-50 transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />

      {/* Content */}
      <div className="relative h-full max-w-6xl mx-auto px-6 flex flex-col justify-end pb-14 lg:pb-20">
        <div className="max-w-2xl animate-fade-in" key={current.id}>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-3">
            <TrendingUp size={12} />
            {current.category}
          </span>
          <h2 className="text-3xl lg:text-5xl font-bold text-white leading-tight mb-3 font-sans">
            {current.title}
          </h2>
          <p className="text-sm lg:text-base text-white/70 mb-5 line-clamp-2 font-sans">
            {current.subtitle}
          </p>
          <div className="flex items-center gap-4">
            <Link
              to={current.link}
              className="inline-flex items-center gap-2 bg-white text-black px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-full hover:bg-emerald-400 hover:text-black transition-colors"
            >
              {current.cta} <ArrowRight size={14} />
            </Link>
            {current.readTime && (
              <span className="text-xs text-white/50 flex items-center gap-1">
                <Clock size={12} /> {current.readTime}
              </span>
            )}
          </div>
        </div>

        {/* Carousel controls */}
        {featured.length > 1 && (
          <div className="absolute bottom-6 right-6 flex items-center gap-3">
            <button onClick={prev} className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white/70 hover:bg-white/10 transition-colors">
              <ChevronLeft size="16" />
            </button>
            <span className="text-xs text-white/50 font-mono tabular-nums">
              {String(idx + 1).padStart(2, "0")} / {String(featured.length).padStart(2, "0")}
            </span>
            <button onClick={next} className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center text-white/70 hover:bg-white/10 transition-colors">
              <ChevronRight size="16" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Article Card                                                       */
/* ------------------------------------------------------------------ */
function ArticleCard({ article }: { article: ReturnType<typeof useAdminData>["articles"][number] }) {
  return (
    <Link to={`/trends/${article.id}`} className="group block">
      <div className="aspect-[16/10] rounded-lg overflow-hidden mb-3 bg-zinc-800">
        <img
          src={article.image}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90 group-hover:opacity-100"
          loading="lazy"
        />
      </div>
      <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-emerald-400 mb-1 block">
        {article.category}
      </span>
      <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors mb-1.5 leading-snug font-sans">
        {article.title}
      </h3>
      <p className="text-sm text-zinc-400 line-clamp-2 mb-2 font-sans">
        {article.excerpt}
      </p>
      <div className="flex items-center gap-3 text-xs text-zinc-500">
        <span>{article.date}</span>
        <span className="flex items-center gap-1"><Clock size={11} /> {article.readTime}</span>
      </div>
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/*  Article Detail                                                     */
/* ------------------------------------------------------------------ */
function ArticleDetail({ article, allArticles }: { article: ReturnType<typeof useAdminData>["articles"][number] & { body?: string }; allArticles: ReturnType<typeof useAdminData>["articles"] }) {
  const related = allArticles.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Hero banner */}
      <div className="relative h-[45vh] lg:h-[55vh] overflow-hidden">
        <img src={article.image} alt={article.title} className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/70 to-transparent" />
        <div className="relative h-full max-w-4xl mx-auto px-6 flex flex-col justify-end pb-12">
          <Link to="/trends" className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-1 mb-6">
            <ArrowLeft size={14} /> Back to Trends
          </Link>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-2">
            {article.category}
          </span>
          <h1 className="text-3xl lg:text-5xl font-bold leading-tight mb-3 font-sans">
            {article.title}
          </h1>
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <span>{article.date}</span>
            <span className="flex items-center gap-1"><Clock size={13} /> {article.readTime}</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <article className="max-w-3xl mx-auto px-6 py-12">
        <div 
          className="text-lg text-zinc-300 leading-relaxed whitespace-pre-wrap font-sans prose prose-invert prose-emerald max-w-none"
          dangerouslySetInnerHTML={{ __html: article.body ?? article.excerpt }}
        />
      </article>

      {/* Related */}
      {related.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 pb-16">
          <div className="border-t border-zinc-800 pt-12">
            <h3 className="text-xl font-bold text-white mb-8 font-sans">More from Trends</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {related.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Trends Page                                                   */
/* ------------------------------------------------------------------ */
export default function Trends() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { articles, settings, trendsCategories, banners } = useAdminData();
  const [activeCategory, setActiveCategory] = useState("all");

  const article = id ? articles.find((a) => a.id === id) : null;

  const filtered = useMemo(() => {
    if (activeCategory === "all") return articles;
    return articles.filter((a) => a.category.toLowerCase() === activeCategory.toLowerCase());
  }, [articles, activeCategory]);

  /* ---- Detail view ---- */
  if (id && !article) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-center px-4">
        <div>
          <p className="text-zinc-400 mb-3">Article not found.</p>
          <button onClick={() => navigate("/trends")} className="text-emerald-400 text-sm hover:underline">
            Back to Trends
          </button>
        </div>
      </div>
    );
  }

  if (article) {
    return <ArticleDetail article={article as typeof article & { body?: string }} allArticles={articles} />;
  }

  /* ---- List view ---- */
  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Top bar */}
      <div className="bg-zinc-950 border-b border-zinc-800 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 h-12 flex items-center justify-between">
          <Link to="/" className="text-xs text-zinc-500 hover:text-white transition-colors flex items-center gap-1">
            <ArrowLeft size={12} /> Back to Aurova
          </Link>
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-emerald-400">
            {settings.siteName} Trends
          </span>
          <span className="text-xs text-zinc-600">{articles.length} articles</span>
        </div>
      </div>

      {/* Hero carousel */}
      <HeroCarousel articles={articles} settings={settings} banners={banners} />

      {/* Category filter + grid */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        {/* Category pills */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setActiveCategory("all")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
              activeCategory === "all"
                ? "bg-emerald-400 text-black"
                : "bg-zinc-800/60 text-zinc-400 hover:bg-zinc-700 hover:text-white"
            }`}
          >
            <Newspaper size={13} />
            All
          </button>
          {trendsCategories.map((cat) => {
            const active = activeCategory === cat.value;
            // @ts-ignore
            const Icon = LucideIcons[cat.iconName] || Newspaper;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.value)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                  active
                    ? "bg-emerald-400 text-black"
                    : "bg-zinc-800/60 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                }`}
              >
                <Icon size={13} />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-zinc-500">
            No articles in this category yet.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        )}
      </section>

      {/* Footer band */}
      <div className="border-t border-zinc-800 py-8 text-center">
        <p className="text-xs text-zinc-600">
          Aurova Trends — Interior Innovation, Research & Design
        </p>
      </div>
    </div>
  );
}
