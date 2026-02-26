import categoryBedroom from "@/assets/category-bedroom.jpg";
import categoryLighting from "@/assets/category-lighting.jpg";
import categoryWallArt from "@/assets/category-wall-art.jpg";
import categoryFurniture from "@/assets/category-furniture.jpg";
import categoryTextiles from "@/assets/category-textiles.jpg";
import categoryDecor from "@/assets/category-decor.jpg";

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  badge?: string;
  description: string;
  colors?: string[];
  style?: string;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  count: number;
}

export const categories: Category[] = [];

export const products: Product[] = [];

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string;
  readTime: string;
}

export const articles: Article[] = [];

export interface ColourPalette {
  id: string;
  name: string;
  description: string;
  colors: string[];
  mood: string;
  spaceType: string;
  image: string;
}

export const palettes: ColourPalette[] = [];
