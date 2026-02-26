import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Heart, Minus, Plus, Star, Truck, RotateCcw, Shield } from "lucide-react";
import { useState } from "react";
import { addToCart } from "@/data/cart";
import ProductCard from "@/components/ProductCard";
import { useCurrency } from "@/providers/CurrencyProvider";
import { toast } from "sonner";
import { useAdminData } from "@/providers/AdminDataProvider";
import { getEffectivePriceUsd, getIsDiscounted, getOriginalPriceUsd } from "@/lib/pricing";

export default function ProductDetail() {
  const { id } = useParams();
  const { products } = useAdminData();
  const product = products.find((p) => p.id === id);
  const [qty, setQty] = useState(1);
  const { formatMoney } = useCurrency();

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">Product not found.</p>
        <Link to="/shop" className="text-gold text-sm hover:underline mt-2 inline-block">
          Back to shop
        </Link>
      </div>
    );
  }

  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const effectivePrice = getEffectivePriceUsd(product);
  const discounted = getIsDiscounted(product);
  const original = getOriginalPriceUsd(product);

  const handleAdd = () => {
    const toAdd = discounted ? { ...product, price: effectivePrice, originalPrice: original } : product;
    for (let i = 0; i < qty; i++) addToCart(toAdd);
    toast.success(`${product.name} (×${qty}) added to cart`);
  };

  return (
    <main className="container mx-auto px-4 py-8 lg:py-12">
      <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft size={14} /> Back to shop
      </Link>

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Image */}
        <div className="aspect-square rounded-sm overflow-hidden bg-secondary">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.2em] text-gold mb-2 font-body font-semibold">
            {product.category.replace("-", " ")}
          </p>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground mb-3">
            {product.name}
          </h1>
          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={14}
                  className={i < Math.floor(product.rating) ? "fill-gold text-gold" : "text-border"}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating} ({product.reviewCount} reviews)
            </span>
          </div>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-2xl font-bold text-foreground">{formatMoney(effectivePrice)}</span>
            {original && (
              <span className="text-lg text-muted-foreground line-through">{formatMoney(original)}</span>
            )}
            {original && (
              <span className="text-sm font-semibold text-sale">
                Save {formatMoney(original - effectivePrice)}
              </span>
            )}
          </div>

          <p className="text-muted-foreground mb-6 leading-relaxed">{product.description}</p>

          {product.colors && (
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Colour / Finish
              </p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    className="px-3 py-1.5 text-xs border border-border rounded-sm hover:border-gold transition-colors"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Add to Cart */}
          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-center border border-border rounded-sm">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="w-10 h-10 flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
              >
                <Minus size={14} />
              </button>
              <span className="w-10 text-center text-sm font-medium">{qty}</span>
              <button
                onClick={() => setQty(qty + 1)}
                className="w-10 h-10 flex items-center justify-center text-foreground hover:bg-secondary transition-colors"
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              onClick={handleAdd}
              className="flex-1 bg-primary text-primary-foreground py-3 text-sm font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity rounded-sm"
            >
              Add to Cart
            </button>
            <button
              onClick={() => toast.info("Wishlist is coming soon")}
              className="w-10 h-10 border border-border rounded-sm flex items-center justify-center hover:border-gold transition-colors"
            >
              <Heart size={16} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-4 border-t border-border pt-6">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Truck size={16} /> Free Shipping
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <RotateCcw size={16} /> 30-Day Returns
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield size={16} /> 2-Year Warranty
            </div>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16 lg:mt-24">
          <h2 className="text-xl font-display font-bold text-foreground mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
