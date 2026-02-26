import type { Product } from "./products";

export interface WishlistItem {
  product: Product;
}

const STORAGE_KEY = "aurova.wishlist.v1";

let wishlistItems: WishlistItem[] = load();
let listeners: Set<() => void> = new Set();

function load(): WishlistItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { product: Product }[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlistItems));
  } catch {
    // ignore storage errors
  }
}

function notify() {
  persist();
  listeners.forEach((l) => l());
}

export function getWishlistItems() {
  return wishlistItems;
}

export function getWishlistCount() {
  return wishlistItems.length;
}

export function isWishlisted(productId: string) {
  return wishlistItems.some((i) => i.product.id === productId);
}

export function addToWishlist(product: Product) {
  if (isWishlisted(product.id)) return;
  wishlistItems = [{ product }, ...wishlistItems];
  notify();
}

export function removeFromWishlist(productId: string) {
  wishlistItems = wishlistItems.filter((i) => i.product.id !== productId);
  notify();
}

export function toggleWishlist(product: Product) {
  if (isWishlisted(product.id)) {
    removeFromWishlist(product.id);
  } else {
    addToWishlist(product);
  }
}

export function clearWishlist() {
  wishlistItems = [];
  notify();
}

export function subscribeToWishlist(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
