import React from "react";
import type { Product, Article, Category, ColourPalette } from "@/data/products";
import { products as seedProducts, articles as seedArticles, categories as seedCategories, palettes as seedPalettes } from "@/data/products";
import { supabaseEnabled, loadAll, repo } from "@/lib/supabaseRepo";

export type OrderItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  customer: string;
  email: string;
  items: OrderItem[];
  totalUsd: number;
  status: "Processing" | "Shipped" | "Delivered" | "Cancelled";
  date: string;
};

export type Banner = {
  id: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  href: string;
  image: string;
  active: boolean;
  placement: "home" | "trends";
};

export type TrendsCategory = {
  id: string;
  label: string;
  value: string;
  iconName: string; // lucide-react icon name string
};

export type SiteSettings = {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialLinks: {
    instagram?: string;
    pinterest?: string;
    twitter?: string;
    facebook?: string;
  };
  trendsHeroImage?: string;
  trendsHeroTitle?: string;
  trendsHeroSubtitle?: string;
  defaultCurrency: string;
  exchangeRates: Record<string, number>;
};

export type DesignGuide = {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  pdfUrl: string;
  coverImage: string;
  active: boolean;
};

type PersistedDataV1 = {
  version: 1;
  products: Product[];
  articles: (Article & { body?: string; featured?: boolean })[];
  banners?: Banner[];
  orders?: Order[];
  categories: Category[];
  palettes: ColourPalette[];
  trendsCategories?: TrendsCategory[];
  settings: SiteSettings;
  designGuides?: DesignGuide[];
};

type AdminDataContextValue = {
  products: Product[];
  articles: (Article & { body?: string; featured?: boolean })[];
  banners: Banner[];
  orders: Order[];
  categories: Category[];
  palettes: ColourPalette[];
  trendsCategories: TrendsCategory[];
  settings: SiteSettings;
  designGuides: DesignGuide[];
  upsertProduct: (next: Product) => void;
  deleteProduct: (id: string) => void;
  upsertArticle: (next: Article & { body?: string; featured?: boolean }) => void;
  deleteArticle: (id: string) => void;
  upsertBanner: (next: Banner) => void;
  deleteBanner: (id: string) => void;
  upsertCategory: (next: Category) => void;
  deleteCategory: (id: string) => void;
  upsertPalette: (next: ColourPalette) => void;
  deletePalette: (id: string) => void;
  upsertTrendsCategory: (next: TrendsCategory) => void;
  deleteTrendsCategory: (id: string) => void;
  upsertDesignGuide: (next: DesignGuide) => void;
  deleteDesignGuide: (id: string) => void;
  updateSettings: (next: SiteSettings) => void;
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: Order["status"]) => void;
  deleteOrder: (id: string) => void;
  fileToDataUrl: (file: File) => Promise<string>;
};

const STORAGE_KEY = "aurova.adminData.v1";

const AdminDataContext = React.createContext<AdminDataContextValue | null>(null);

const defaultTrendsCategories: TrendsCategory[] = [
  { id: "1", label: "Innovation", value: "Innovation", iconName: "Lightbulb" },
  { id: "2", label: "Trends", value: "Trends", iconName: "TrendingUp" },
  { id: "3", label: "Research", value: "Research", iconName: "FlaskConical" },
];

const defaultSettings: SiteSettings = {
  siteName: "Aurova",
  siteDescription: "Curated décor, furniture, and inspiration for modern living.",
  contactEmail: "hello@aurova.design",
  contactPhone: "",
  address: "Accra, Ghana",
  socialLinks: {
    instagram: "https://instagram.com/aurova",
    pinterest: "https://pinterest.com/aurova",
  },
  trendsHeroTitle: "Design Intelligence",
  trendsHeroSubtitle: "Exploring the intersection of innovation, aesthetics, and modern living.",
  defaultCurrency: "USD",
  exchangeRates: {
    USD: 1,
    GBP: 0.79,
    EUR: 0.92,
    CAD: 1.35,
    AUD: 1.52,
    JPY: 150,
    ZAR: 19,
    NGN: 1500,
    KES: 130,
    GHS: 12.5,
  },
};

const seedOrders: Order[] = [];

function loadInitial(): PersistedDataV1 {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw)
      return {
        version: 1,
        products: seedProducts,
        articles: seedArticles,
        banners: [],
        orders: [],
        categories: seedCategories,
        palettes: seedPalettes,
        trendsCategories: defaultTrendsCategories,
        settings: defaultSettings,
        designGuides: [],
      };
    const parsed = JSON.parse(raw) as Partial<PersistedDataV1>;
    if (parsed.version !== 1) {
      return {
        version: 1,
        products: seedProducts,
        articles: seedArticles,
        banners: [],
        orders: [],
        categories: seedCategories,
        palettes: seedPalettes,
        trendsCategories: defaultTrendsCategories,
        settings: defaultSettings,
        designGuides: [],
      };
    }
    return {
      version: 1,
      products: Array.isArray(parsed.products) && parsed.products.length > 0
        ? (parsed.products as unknown[]).map((p) => {
            if (!p || typeof p !== "object") return p as Product;
            const { discountAmount: _discountAmount, ...rest } = p as Record<string, unknown>;
            return rest as unknown as Product;
          })
        : seedProducts,
      articles: Array.isArray(parsed.articles) && parsed.articles.length > 0
        ? ((parsed.articles as (Article & { body?: string; featured?: boolean })[]).map((a) => ({ ...a, body: a.body ?? a.excerpt, featured: a.featured ?? false })) as (Article & { body?: string; featured?: boolean })[])
        : seedArticles,
      banners: Array.isArray(parsed.banners) ? (parsed.banners as Banner[]).map(b => ({ ...b, placement: b.placement || "home" })) : [],
      orders: Array.isArray((parsed as Record<string, unknown>).orders) ? ((parsed as Record<string, unknown>).orders as Order[]) : [],
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? (parsed.categories as Category[]) : seedCategories,
      palettes: Array.isArray(parsed.palettes) && parsed.palettes.length > 0 ? (parsed.palettes as ColourPalette[]) : seedPalettes,
      trendsCategories: Array.isArray(parsed.trendsCategories) ? (parsed.trendsCategories as TrendsCategory[]) : defaultTrendsCategories,
      settings: parsed.settings ? { ...defaultSettings, ...parsed.settings } : defaultSettings,
      designGuides: Array.isArray(parsed.designGuides) ? (parsed.designGuides as DesignGuide[]) : [],
    };
  } catch {
    return {
      version: 1,
      products: seedProducts,
      articles: seedArticles,
      banners: [],
      orders: [],
      categories: seedCategories,
      palettes: seedPalettes,
      trendsCategories: defaultTrendsCategories,
      settings: defaultSettings,
      designGuides: [],
    };
  }
}

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = React.useState<PersistedDataV1>(() => loadInitial());

  React.useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      if (!supabaseEnabled) return;
      const fetched = await loadAll();
      if (!mounted || !fetched) return;
      setData((prev) => ({
        ...prev,
        products: fetched.products?.length ? fetched.products : prev.products,
        articles: fetched.articles?.length ? fetched.articles : prev.articles,
        banners: fetched.banners?.length ? fetched.banners : prev.banners,
        orders: fetched.orders?.length ? fetched.orders : prev.orders,
        categories: fetched.categories?.length ? fetched.categories : prev.categories,
        palettes: fetched.palettes?.length ? fetched.palettes : prev.palettes,
        trendsCategories: fetched.trendsCategories?.length ? fetched.trendsCategories : prev.trendsCategories,
        designGuides: fetched.designGuides?.length ? fetched.designGuides : prev.designGuides,
      }));
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const upsertProduct = React.useCallback((next: Product) => {
    setData((prev) => {
      const idx = prev.products.findIndex((p) => p.id === next.id);
      const products = idx === -1 ? [next, ...prev.products] : prev.products.map((p) => (p.id === next.id ? next : p));
      return { ...prev, products };
    });
    repo.upsertProduct(next);
  }, []);

  const deleteProduct = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
    repo.deleteProduct(id);
  }, []);

  const upsertArticle = React.useCallback((next: Article & { body?: string; featured?: boolean }) => {
    setData((prev) => {
      const normalized = { ...next, body: next.body ?? next.excerpt, featured: next.featured ?? false };
      const idx = prev.articles.findIndex((a) => a.id === next.id);
      const articles = idx === -1 ? [normalized, ...prev.articles] : prev.articles.map((a) => (a.id === next.id ? normalized : a));
      return { ...prev, articles };
    });
    repo.upsertArticle(next);
  }, []);

  const deleteArticle = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, articles: prev.articles.filter((a) => a.id !== id) }));
    repo.deleteArticle(id);
  }, []);

  const upsertBanner = React.useCallback((next: Banner) => {
    setData((prev) => {
      const current = prev.banners ?? [];
      const idx = current.findIndex((b) => b.id === next.id);
      const banners = idx === -1 ? [next, ...current] : current.map((b) => (b.id === next.id ? next : b));
      return { ...prev, banners };
    });
    repo.upsertBanner(next);
  }, []);

  const deleteBanner = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, banners: (prev.banners ?? []).filter((b) => b.id !== id) }));
    repo.deleteBanner(id);
  }, []);

  const upsertCategory = React.useCallback((next: Category) => {
    setData((prev) => {
      const idx = prev.categories.findIndex((c) => c.id === next.id);
      const categories = idx === -1 ? [next, ...prev.categories] : prev.categories.map((c) => (c.id === next.id ? next : c));
      return { ...prev, categories };
    });
    repo.upsertCategory(next);
  }, []);

  const deleteCategory = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) }));
    repo.deleteCategory(id);
  }, []);

  const upsertPalette = React.useCallback((next: ColourPalette) => {
    setData((prev) => {
      const idx = prev.palettes.findIndex((p) => p.id === next.id);
      const palettes = idx === -1 ? [next, ...prev.palettes] : prev.palettes.map((p) => (p.id === next.id ? next : p));
      return { ...prev, palettes };
    });
    repo.upsertPalette(next);
  }, []);

  const deletePalette = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, palettes: prev.palettes.filter((p) => p.id !== id) }));
    repo.deletePalette(id);
  }, []);

  const upsertTrendsCategory = React.useCallback((next: TrendsCategory) => {
    setData((prev) => {
      const current = prev.trendsCategories ?? [];
      const idx = current.findIndex((c) => c.id === next.id);
      const trendsCategories = idx === -1 ? [next, ...current] : current.map((c) => (c.id === next.id ? next : c));
      return { ...prev, trendsCategories };
    });
    repo.upsertTrendsCategory(next);
  }, []);

  const deleteTrendsCategory = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, trendsCategories: (prev.trendsCategories ?? []).filter((c) => c.id !== id) }));
    repo.deleteTrendsCategory(id);
  }, []);

  const upsertDesignGuide = React.useCallback((next: DesignGuide) => {
    setData((prev) => {
      const current = prev.designGuides ?? [];
      const idx = current.findIndex((g) => g.id === next.id);
      const designGuides = idx === -1 ? [next, ...current] : current.map((g) => (g.id === next.id ? next : g));
      return { ...prev, designGuides };
    });
    repo.upsertDesignGuide(next);
  }, []);

  const deleteDesignGuide = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, designGuides: (prev.designGuides ?? []).filter((g) => g.id !== id) }));
    repo.deleteDesignGuide(id);
  }, []);

  const updateSettings = React.useCallback((next: SiteSettings) => {
    setData((prev) => ({ ...prev, settings: next }));
  }, []);

  const addOrder = React.useCallback((order: Order) => {
    setData((prev) => ({ ...prev, orders: [order, ...(prev.orders ?? [])] }));
    repo.upsertOrder(order);
  }, []);

  const updateOrderStatus = React.useCallback((id: string, status: Order["status"]) => {
    setData((prev) => ({
      ...prev,
      orders: (prev.orders ?? []).map((o) => (o.id === id ? { ...o, status } : o)),
    }));
  }, []);

  const deleteOrder = React.useCallback((id: string) => {
    setData((prev) => ({ ...prev, orders: (prev.orders ?? []).filter((o) => o.id !== id) }));
    repo.deleteOrder(id);
  }, []);

  const fileToDataUrl = React.useCallback((file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(file);
    });
  }, []);

  const value: AdminDataContextValue = {
    products: data.products,
    articles: data.articles,
    banners: data.banners ?? [],
    orders: data.orders ?? [],
    categories: data.categories,
    palettes: data.palettes,
    trendsCategories: data.trendsCategories ?? [],
    settings: data.settings,
    designGuides: data.designGuides ?? [],
    upsertProduct,
    deleteProduct,
    upsertArticle,
    deleteArticle,
    upsertBanner,
    deleteBanner,
    upsertCategory,
    deleteCategory,
    upsertPalette,
    deletePalette,
    upsertTrendsCategory,
    deleteTrendsCategory,
    upsertDesignGuide,
    deleteDesignGuide,
    updateSettings,
    addOrder,
    updateOrderStatus,
    deleteOrder,
    fileToDataUrl,
  };

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const ctx = React.useContext(AdminDataContext);
  if (!ctx) throw new Error("useAdminData must be used within AdminDataProvider");
  return ctx;
}
