import { Link } from "react-router-dom";
import { Trash2, ArrowLeft, ShoppingBag, Heart } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";
import { useCurrency } from "@/providers/CurrencyProvider";
import { addToCart } from "@/data/cart";
import { toast } from "sonner";

export default function Wishlist() {
  const { items, count, removeFromWishlist, clearWishlist } = useWishlist();
  const { formatMoney } = useCurrency();

  if (count === 0) {
    return (
      <main className="container mx-auto px-4 py-20 text-center">
        <Heart size={48} className="mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-display font-bold text-foreground mb-2">Your wishlist is empty</h1>
        <p className="text-muted-foreground mb-6">Save items you love to revisit later.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 text-sm font-semibold uppercase tracking-wider rounded-sm"
        >
          Browse Products
        </Link>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 lg:py-12">
      <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft size={14} /> Continue Shopping
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-bold text-foreground">
          Wishlist ({count})
        </h1>
        <button
          onClick={clearWishlist}
          className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground hover:text-sale transition-colors"
        >
          Clear wishlist
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.product.id} className="p-4 border border-border rounded-sm">
            <Link to={`/product/${item.product.id}`} className="block rounded-sm overflow-hidden bg-secondary aspect-square">
              <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
            </Link>
            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link to={`/product/${item.product.id}`} className="text-sm font-medium text-foreground hover:text-gold transition-colors line-clamp-1">
                  {item.product.name}
                </Link>
                <p className="text-xs text-muted-foreground capitalize mt-0.5">
                  {item.product.category.replace("-", " ")}
                </p>
                <p className="text-sm font-semibold mt-1">
                  {formatMoney(item.product.price)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    addToCart(item.product);
                    toast.success("Moved to cart");
                    removeFromWishlist(item.product.id);
                  }}
                  className="px-3 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded-sm hover:opacity-90 transition-opacity inline-flex items-center gap-1"
                >
                  <ShoppingBag size={12} />
                  Add to cart
                </button>
                <button
                  onClick={() => removeFromWishlist(item.product.id)}
                  className="text-muted-foreground hover:text-sale transition-colors"
                  aria-label="Remove"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
