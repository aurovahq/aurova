import { useSyncExternalStore } from "react";
import {
  getCartItems,
  getCartCount,
  getCartTotal,
  subscribeToCart,
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  type CartItem,
} from "@/data/cart";

export function useCart() {
  const items = useSyncExternalStore(subscribeToCart, getCartItems);
  const count = useSyncExternalStore(subscribeToCart, getCartCount);
  const total = useSyncExternalStore(subscribeToCart, getCartTotal);

  return {
    items,
    count,
    total,
    addToCart,
    removeFromCart,
    updateQuantity: updateCartQuantity,
    clearCart,
  };
}
