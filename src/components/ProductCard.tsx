import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/data/products";
import { addToCart } from "@/data/cart";
import { useCurrency } from "@/providers/CurrencyProvider";
import { toast } from "sonner";
import { getEffectivePriceUsd, getIsDiscounted, getOriginalPriceUsd } from "@/lib/pricing";
import { useWishlist } from "@/hooks/useWishlist";

export default function ProductCard({ product }: { product: Product }) {
  const { formatMoney } = useCurrency();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const effectivePrice = getEffectivePriceUsd(product);
  const discounted = getIsDiscounted(product);
  const original = getOriginalPriceUsd(product);

  const badge = product.badge || (discounted ? "Sale" : "");

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(discounted ? { ...product, price: effectivePrice, originalPrice: original } : product);
    toast.success(`${product.name} added to cart`);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(discounted ? { ...product, price: effectivePrice, originalPrice: original } : product);
    const nowLiked = isWishlisted(product.id);
    toast.success(nowLiked ? "Added to wishlist" : "Removed from wishlist");
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group block"
    >
      <div className="relative aspect-square overflow-hidden rounded-sm bg-secondary mb-3">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        {badge && (
          <span
            className={`absolute top-3 left-3 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-sm ${
              badge === "Sale"
                ? "bg-sale text-accent-foreground"
                : "bg-primary text-primary-foreground"
            }`}
          >
            {badge}
          </span>
        )}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleWishlist}
            className="w-8 h-8 bg-background/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-background transition-colors"
            aria-label="Add to wishlist"
          >
            <Heart size={14} className={isWishlisted(product.id) ? "text-gold" : undefined} />
          </button>
          <button
            onClick={handleAddToCart}
            className="w-8 h-8 bg-background/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-background transition-colors"
            aria-label="Add to cart"
          >
            <ShoppingBag size={14} />
          </button>
        </div>
      </div>
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
          {product.category.replace("-", " ")}
        </p>
        <h3 className="font-body text-sm font-medium text-foreground group-hover:text-gold transition-colors line-clamp-1">
          {product.name}
        </h3>
        <div className="flex items-center gap-1 mt-1 mb-1">
          <Star size={12} className="fill-gold text-gold" />
          <span className="text-xs text-muted-foreground">
            {product.rating} ({product.reviewCount})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            {formatMoney(effectivePrice)}
          </span>
          {original && (
            <span className="text-xs text-muted-foreground line-through">
              {formatMoney(original)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
