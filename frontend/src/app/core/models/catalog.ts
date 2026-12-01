export interface Category {
  id: number; name: string; slug: string; image: string; productCount: number;
}
export interface Variant {
  id: number; sku: string; color: string; hex: string;
  stockSuits: number; price: number; images: string[];
}
export interface Product {
  id: number; slug: string; name: string; brand: string; categorySlug: string;
  description: string; composition: string; season: string; width: string;
  pricePerSuit: number; variants: Variant[];
}
export interface CartLine {
  variantId: number; productSlug: string; name: string; color: string;
  image: string; price: number; qty: number; length: 'suit' | 'double';
}
