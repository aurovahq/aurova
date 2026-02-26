import type { Product } from "./products";

export interface CartItem {
  product: Product;
  quantity: number;
}

let cartItems: CartItem[] = [];
let listeners: Set<() => void> = new Set();

function notify() {
  listeners.forEach((l) => l());
}

export function getCartItems() {
  return cartItems;
}

export function addToCart(product: Product) {
  const existing = cartItems.find((i) => i.product.id === product.id);
  if (existing) {
    cartItems = cartItems.map((i) =>
      i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
    );
  } else {
    cartItems = [...cartItems, { product, quantity: 1 }];
  }
  notify();
}

export function removeFromCart(productId: string) {
  cartItems = cartItems.filter((i) => i.product.id !== productId);
  notify();
}

export function updateCartQuantity(productId: string, quantity: number) {
  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }
  cartItems = cartItems.map((i) =>
    i.product.id === productId ? { ...i, quantity } : i
  );
  notify();
}

export function clearCart() {
  cartItems = [];
  notify();
}

export function getCartTotal() {
  return cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
}

export function getCartCount() {
  return cartItems.reduce((sum, i) => sum + i.quantity, 0);
}

export function subscribeToCart(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
