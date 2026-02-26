import { useSyncExternalStore } from "react";
import {
  getWishlistItems,
  getWishlistCount,
  subscribeToWishlist,
  addToWishlist,
  removeFromWishlist,
  toggleWishlist,
  clearWishlist,
  isWishlisted,
  type WishlistItem,
} from "@/data/wishlist";

export function useWishlist() {
  const items = useSyncExternalStore(subscribeToWishlist, getWishlistItems);
  const count = useSyncExternalStore(subscribeToWishlist, getWishlistCount);

  return {
    items,
    count,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    clearWishlist,
    isWishlisted,
  } as {
    items: WishlistItem[];
    count: number;
    addToWishlist: typeof addToWishlist;
    removeFromWishlist: typeof removeFromWishlist;
    toggleWishlist: typeof toggleWishlist;
    clearWishlist: typeof clearWishlist;
    isWishlisted: typeof isWishlisted;
  };
}
