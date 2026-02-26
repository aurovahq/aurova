import { Link } from "react-router-dom";
import { Share2, Bookmark, BookOpen, Download, ShoppingBag } from "lucide-react";
import { useAdminData } from "@/providers/AdminDataProvider";
import { useCurrency } from "@/providers/CurrencyProvider";

export default function Palettes() {
  const { palettes, designGuides } = useAdminData();
  const { formatMoney } = useCurrency();

  const activeGuides = designGuides.filter(g => g.active);

  return (
    <main className="container mx-auto px-4 py-8 lg:py-12">
      <div className="mb-10 pt-20">
        <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
          Digital Guide
        </p>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground mb-3">
          Colour & Aesthetics
        </h1>
        <p className="text-muted-foreground max-w-xl">
          Explore curated palettes designed for every room, mood, and style.
          Each palette includes product suggestions from our marketplace.
        </p>
      </div>

      {/* Design Guides Section */}
      {activeGuides.length > 0 && (
        <section className="mb-20">
          <div className="flex items-end justify-between mb-8 border-b border-border pb-4">
            <div>
              <h2 className="text-2xl font-display font-bold text-foreground uppercase tracking-tight">Premium Design Guides</h2>
              <p className="text-sm text-muted-foreground mt-1">Professional interior design books for your home</p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {activeGuides.map((guide) => (
              <div key={guide.id} className="flex flex-col sm:flex-row gap-6 p-6 border border-border rounded-sm bg-warm group hover:border-gold transition-colors">
                <div className="w-full sm:w-48 aspect-[3/4] overflow-hidden rounded-sm shadow-md shrink-0">
                  <img src={guide.coverImage} alt={guide.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-display font-bold text-foreground mb-3">{guide.title}</h3>
                    <div 
                      className="text-sm text-muted-foreground mb-6 prose prose-sm prose-invert line-clamp-4 max-w-none"
                      dangerouslySetInnerHTML={{ __html: guide.description }}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Price</span>
                      <div className="flex items-center gap-2">
                        <span className={guide.discountPrice ? "text-sm line-through text-muted-foreground" : "text-lg font-bold text-foreground"}>
                          {formatMoney(guide.price)}
                        </span>
                        {guide.discountPrice && (
                          <span className="text-xl font-bold text-sale">
                            {formatMoney(guide.discountPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <button className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:opacity-90 transition-opacity">
                      <ShoppingBag size={14} /> Buy Guide
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="flex items-end justify-between mb-8">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground uppercase tracking-tight">Curated Palettes</h2>
          <p className="text-sm text-muted-foreground mt-1">Inspiration for your next project</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {palettes.map((palette) => (
          <div key={palette.id} className="border border-border rounded-sm overflow-hidden group bg-card flex flex-col">
            <div className="p-8 bg-secondary/30 flex items-center justify-center gap-4">
              {palette.colors.map((color, idx) => (
                <div
                  key={idx}
                  className="w-16 h-16 rounded-full border border-black/5 shadow-sm transition-transform duration-300 group-hover:scale-110"
                  style={{ 
                    backgroundColor: color,
                    transitionDelay: `${idx * 50}ms`
                  }}
                  title={color}
                />
              ))}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="font-display text-xl font-bold text-foreground mb-1">
                {palette.name}
              </h3>
              <p className="text-[10px] text-gold uppercase font-bold tracking-[0.2em] mb-4">
                {palette.mood} · {palette.spaceType}
              </p>
              <div 
                className="text-sm text-muted-foreground mb-6 prose prose-sm prose-invert max-w-none flex-1"
                dangerouslySetInnerHTML={{ __html: palette.description }}
              />
              <div className="flex items-center gap-2 mt-auto">
                <Link
                  to="/shop"
                  className="flex-1 text-center bg-primary text-primary-foreground py-2.5 text-xs font-bold uppercase tracking-wider rounded-sm hover:opacity-90 transition-opacity"
                >
                  Shop This Look
                </Link>
                <button className="w-10 h-10 border border-border rounded-sm flex items-center justify-center hover:border-gold transition-colors text-muted-foreground hover:text-gold">
                  <Bookmark size={16} />
                </button>
                <button className="w-10 h-10 border border-border rounded-sm flex items-center justify-center hover:border-gold transition-colors text-muted-foreground hover:text-gold">
                  <Share2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
