import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag, User as UserIcon } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { useCurrency } from "@/providers/CurrencyProvider";
import { toast } from "sonner";
import { useAdminData, type Order } from "@/providers/AdminDataProvider";
import { useUser } from "@/providers/UserProvider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Cart() {
  const { items, count, total, removeFromCart, updateQuantity, clearCart } = useCart();
  const { formatMoney } = useCurrency();
  const { addOrder, orders } = useAdminData();
  const { user, isAuthenticated } = useUser();
  const navigate = useNavigate();

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  // Update name/email when user changes
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to place an order");
      navigate("/auth");
      return;
    }
    
    if (!name.trim()) { toast.error("Name is required"); return; }
    if (!email.trim()) { toast.error("Email is required"); return; }

    const orderId = `#${(1248 + orders.length).toString()}`;
    const order: Order = {
      id: orderId,
      customer: name.trim(),
      email: email.trim(),
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        image: i.product.image,
        price: i.product.price,
        quantity: i.quantity,
      })),
      totalUsd: total,
      status: "Processing",
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" }),
    };

    addOrder(order);
    clearCart();
    setCheckoutOpen(false);
    setName("");
    setEmail("");
    toast.success(`Order ${orderId} placed successfully!`);
    navigate("/");
  };

  if (count === 0) {
    return (
      <main className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag size={48} className="mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-display font-bold text-foreground mb-2">Your cart is empty</h1>
        <p className="text-muted-foreground mb-6">Discover beautiful pieces for your home.</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 text-sm font-semibold uppercase tracking-wider rounded-sm"
        >
          Continue Shopping
        </Link>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 lg:py-12">
      <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft size={14} /> Continue Shopping
      </Link>

      <h1 className="text-3xl font-display font-bold text-foreground mb-8">
        Shopping Cart ({count})
      </h1>

      <div className="lg:grid lg:grid-cols-[1fr_360px] gap-8">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.product.id}
              className="flex gap-4 p-4 border border-border rounded-sm"
            >
              <Link to={`/product/${item.product.id}`} className="w-20 h-20 shrink-0 rounded-sm overflow-hidden bg-secondary">
                <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.product.id}`} className="text-sm font-medium text-foreground hover:text-gold transition-colors line-clamp-1">
                  {item.product.name}
                </Link>
                <p className="text-xs text-muted-foreground mt-0.5 capitalize">
                  {item.product.category.replace("-", " ")}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-border rounded-sm">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-secondary transition-colors"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="w-8 text-center text-xs font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-secondary transition-colors"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">{formatMoney(item.product.price * item.quantity)}</span>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-muted-foreground hover:text-sale transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="mt-6 lg:mt-0">
          <div className="border border-border rounded-sm p-6 sticky top-24">
            <h3 className="font-display text-lg font-bold mb-4">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatMoney(total)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="text-deep-green font-medium">Free</span>
              </div>
            </div>
            <div className="border-t border-border mt-4 pt-4 flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
            <button
              onClick={() => setCheckoutOpen(true)}
              className="w-full mt-6 bg-primary text-primary-foreground py-3 text-sm font-semibold uppercase tracking-wider rounded-sm hover:opacity-90 transition-opacity"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Checkout</DialogTitle>
            <DialogDescription>
              {isAuthenticated 
                ? "Confirm your details to place the order." 
                : "Enter your details to place the order."}
            </DialogDescription>
          </DialogHeader>
          
          {!isAuthenticated && (
            <div className="bg-gold/5 border border-gold/10 p-3 rounded-sm flex items-center gap-3 mb-2">
              <UserIcon size={16} className="text-gold shrink-0" />
              <p className="text-[11px] text-muted-foreground leading-tight">
                <Link to="/auth" className="text-gold font-bold hover:underline">Sign in</Link> for a faster checkout experience and to track your orders.
              </p>
            </div>
          )}

          <div className="grid gap-4">
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Full Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div className="grid gap-1">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                className="w-full bg-secondary rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
            <div className="border-t border-border pt-3 flex justify-between text-sm font-semibold">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setCheckoutOpen(false)}
              className="px-4 py-2 text-sm font-semibold border border-border rounded-sm hover:bg-secondary transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCheckout}
              className="px-4 py-2 text-sm font-semibold bg-primary text-primary-foreground rounded-sm hover:opacity-90 transition-opacity"
            >
              Place Order
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
