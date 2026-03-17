import { supabase } from "./supabaseClient";
import type { Product, Article, Category, ColourPalette } from "@/data/products";
import type { Banner, TrendsCategory, DesignGuide, Order } from "@/providers/AdminDataProvider";

export const supabaseEnabled = !!supabase;

async function fetchTable<T>(table: string): Promise<T[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from(table).select("*");
  if (error || !data) {
    console.error(`Error fetching ${table}:`, error);
    return [];
  }
  return data as T[];
}

async function upsert(table: string, payload: any) {
  if (!supabase) return;
  const { error } = await supabase.from(table).upsert(payload);
  if (error) console.error(`Error upserting ${table}:`, error);
}

async function remove(table: string, id: string) {
  if (!supabase) return;
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) console.error(`Error deleting from ${table}:`, error);
}

export async function loadAll() {
  if (!supabase) return null;
  
  try {
    const [products, articles, categories, palettes, banners, trendsCategories, designGuides, orders] = await Promise.all([
      fetchTable<Product>("products"),
      fetchTable<Article & { body?: string; featured?: boolean }>("articles"),
      fetchTable<Category>("categories"),
      fetchTable<ColourPalette>("palettes"),
      fetchTable<Banner>("banners"),
      fetchTable<TrendsCategory>("trends_categories"),
      fetchTable<DesignGuide>("design_guides"),
      fetchTable<Order>("orders"),
    ]);
    
    return { products, articles, categories, palettes, banners, trendsCategories, designGuides, orders };
  } catch (error) {
    console.error("Failed to load all data from Supabase:", error);
    return null;
  }
}

export const repo = {
  upsertProduct: (p: Product) => upsert("products", p),
  deleteProduct: (id: string) => remove("products", id),
  upsertArticle: (a: Article & { body?: string; featured?: boolean }) => upsert("articles", a),
  deleteArticle: (id: string) => remove("articles", id),
  upsertBanner: (b: Banner) => upsert("banners", b),
  deleteBanner: (id: string) => remove("banners", id),
  upsertCategory: (c: Category) => upsert("categories", c),
  deleteCategory: (id: string) => remove("categories", id),
  upsertPalette: (p: ColourPalette) => upsert("palettes", p),
  deletePalette: (id: string) => remove("palettes", id),
  upsertTrendsCategory: (c: TrendsCategory) => upsert("trends_categories", c),
  deleteTrendsCategory: (id: string) => remove("trends_categories", id),
  upsertDesignGuide: (g: DesignGuide) => upsert("design_guides", g),
  deleteDesignGuide: (id: string) => remove("design_guides", id),
  upsertOrder: (o: Order) => upsert("orders", o),
  deleteOrder: (id: string) => remove("orders", id),
};
