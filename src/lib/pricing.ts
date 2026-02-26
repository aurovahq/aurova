import type { Product } from "@/data/products";

export function getEffectivePriceUsd(product: Product) {
  const base = product.price;
  const percent = product.discountPercent ?? 0;

  let next = base;
  if (Number.isFinite(percent) && percent > 0) next = next * (1 - percent / 100);

  return Math.max(0, Math.round(next * 100) / 100);
}

export function getOriginalPriceUsd(product: Product) {
  if (product.originalPrice && product.originalPrice > product.price) return product.originalPrice;
  const effective = getEffectivePriceUsd(product);
  if (effective < product.price) return product.price;
  return undefined;
}

export function getIsDiscounted(product: Product) {
  const effective = getEffectivePriceUsd(product);
  return effective < product.price;
}
