import { describe, it, expect, beforeEach } from "vitest";
import {
  getWishlistItems,
  getWishlistCount,
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  clearWishlist,
  isWishlisted,
} from "@/data/wishlist";

const mockProduct = {
  id: "p-1",
  name: "Test Product",
  price: 100,
  image: "",
  category: "decor",
  rating: 4.5,
  reviewCount: 10,
  inStock: true,
  description: "",
} as any;

describe("wishlist store", () => {
  beforeEach(() => {
    clearWishlist();
    // also clear storage to ensure fresh start
    localStorage.removeItem("aurova.wishlist.v1");
  });

  it("adds and removes items", () => {
    expect(getWishlistCount()).toBe(0);
    addToWishlist(mockProduct);
    expect(getWishlistCount()).toBe(1);
    expect(isWishlisted(mockProduct.id)).toBe(true);
    removeFromWishlist(mockProduct.id);
    expect(getWishlistCount()).toBe(0);
    expect(isWishlisted(mockProduct.id)).toBe(false);
  });

  it("toggles items", () => {
    toggleWishlist(mockProduct);
    expect(isWishlisted(mockProduct.id)).toBe(true);
    toggleWishlist(mockProduct);
    expect(isWishlisted(mockProduct.id)).toBe(false);
  });

  it("persists to localStorage", () => {
    addToWishlist(mockProduct);
    const stored = JSON.parse(localStorage.getItem("aurova.wishlist.v1") || "[]");
    expect(Array.isArray(stored)).toBe(true);
    expect(stored[0]?.product?.id).toBe(mockProduct.id);
  });
});
