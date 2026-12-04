import { Injectable, effect, signal } from '@angular/core';

export interface AdminVariant { images?: string[]; id: number; sku: string; color: string; hex: string; stock: number; price: number; }
export interface AdminProduct {
  id: number; slug: string; name: string; categoryId: number; subcategoryId: number | null;
  description: string; composition: string; season: string; width: string; price: number;
  status: 'active' | 'draft'; variants: AdminVariant[];
}
export interface AdminCategory { id: number; name: string; slug: string; active: boolean; }
export interface AdminSubcategory { id: number; categoryId: number; name: string; active: boolean; }
export interface AdminAttribute { id: number; name: string; values: string[]; }
export interface AdminColor { id: number; name: string; hex: string; }

export const LOW_STOCK = 5;
export const slugify = (s: string) => s.toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const v = (id: number, sku: string, color: string, hex: string, stock: number): AdminVariant => ({ id, sku, color, hex, stock, price: 4850 });

const STORE_KEY = 'hh_admin_products';
function loadSaved(): AdminProduct[] | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as AdminProduct[]) : null;
  } catch { return null; }
}

@Injectable({ providedIn: 'root' })
export class AdminCatalog {
  private nid = 1000;
  private next() { return ++this.nid; }

  constructor() {
    const ids = this.products().flatMap(p => [p.id, ...p.variants.map(x => x.id)]);
    this.nid = Math.max(this.nid, ...ids);
    effect(() => {
      const list = this.products();
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORE_KEY, JSON.stringify(list)); }
      catch { /* storage full: photos kam karein */ }
    });
  }

  categories = signal<AdminCategory[]>([
    { id: 1, name: 'Wash and Wear', slug: 'wash-and-wear', active: true },
    { id: 2, name: 'Cotton', slug: 'cotton', active: true },
    { id: 3, name: 'Boski', slug: 'boski', active: true },
    { id: 4, name: 'Winter', slug: 'winter', active: true },
  ]);
  subcategories = signal<AdminSubcategory[]>([
    { id: 1, categoryId: 1, name: 'Latha', active: true },
    { id: 2, categoryId: 1, name: 'Textured', active: true },
    { id: 3, categoryId: 4, name: 'Karandi', active: true },
  ]);
  attributes = signal<AdminAttribute[]>([
    { id: 1, name: 'Season', values: ['All season', 'Summer', 'Winter'] },
    { id: 2, name: 'Weave', values: ['Plain', 'Textured', 'Latha'] },
  ]);
  colors = signal<AdminColor[]>([
    { id: 1, name: 'Black', hex: '#1C1C1E' }, { id: 2, name: 'Maroon', hex: '#5A2A3A' },
    { id: 3, name: 'Navy', hex: '#1F2D4A' }, { id: 4, name: 'Mustard', hex: '#B9803A' },
    { id: 5, name: 'Grey', hex: '#6B6D70' }, { id: 6, name: 'Olive', hex: '#5A5F3A' },
    { id: 7, name: 'Taupe', hex: '#9A8F78' },
  ]);
  products = signal<AdminProduct[]>(loadSaved() ?? [
    { id: 1, slug: 'bristol-textured', name: 'Bristol Textured', categoryId: 1, subcategoryId: 2,
      description: 'Textured slub weave with a soft hand feel. Wash and wear.', composition: 'To be confirmed', season: 'All season', width: 'To be confirmed', price: 4850, status: 'active',
      variants: [v(101, 'BR-BLK-45', 'Black', '#1C1C1E', 28), v(102, 'BR-MRN-45', 'Maroon', '#5A2A3A', 12), v(103, 'BR-NVY-45', 'Navy', '#1F2D4A', 22), v(104, 'BR-MST-45', 'Mustard', '#B9803A', 3)] },
    { id: 2, slug: 'fantasy-latha', name: 'Fantasy Latha', categoryId: 1, subcategoryId: 1,
      description: 'Smooth latha finish for everyday wear.', composition: 'To be confirmed', season: 'All season', width: 'To be confirmed', price: 4850, status: 'active',
      variants: [v(201, 'FL-BLK-45', 'Black', '#1C1C1E', 15), v(202, 'FL-NVY-45', 'Navy', '#1F2D4A', 9), v(203, 'FL-GRY-45', 'Grey', '#6B6D70', 20)] },
    { id: 3, slug: 'four-season', name: 'Four Season', categoryId: 1, subcategoryId: null,
      description: 'A year-round weave that stays comfortable in every season.', composition: 'To be confirmed', season: 'All season', width: 'To be confirmed', price: 4850, status: 'draft',
      variants: [v(301, 'FS-NVY-45', 'Navy', '#1F2D4A', 18), v(302, 'FS-OLV-45', 'Olive', '#5A5F3A', 0), v(303, 'FS-TPE-45', 'Taupe', '#9A8F78', 6)] },
  ]);

  // ----- products -----
  product(id: number) { return this.products().find(p => p.id === id) ?? null; }
  blank(): AdminProduct {
    return { id: 0, slug: '', name: '', categoryId: this.categories()[0]?.id ?? 0, subcategoryId: null, description: '',
      composition: 'To be confirmed', season: 'All season', width: 'To be confirmed', price: 4850, status: 'draft', variants: [] };
  }
  skuTaken(sku: string, productId: number) {
    const s = sku.trim().toLowerCase();
    return this.products().some(p => p.id !== productId && p.variants.some(x => x.sku.trim().toLowerCase() === s));
  }
  saveProduct(p: AdminProduct): AdminProduct {
    const clean: AdminProduct = { ...p, name: p.name.trim(), slug: p.slug || slugify(p.name), variants: p.variants.map(x => ({ ...x, sku: x.sku.trim(), id: x.id || this.next() })) };
    if (!clean.id) { clean.id = this.next(); this.products.update(l => [...l, clean]); }
    else this.products.update(l => l.map(x => (x.id === clean.id ? clean : x)));
    return clean;
  }
  setProductStatus(id: number, status: 'active' | 'draft') { this.products.update(l => l.map(p => (p.id === id ? { ...p, status } : p))); }
  categoryName(id: number) { return this.categories().find(c => c.id === id)?.name ?? '-'; }

  // ----- categories -----
  addCategory(name: string) { this.categories.update(l => [...l, { id: this.next(), name: name.trim(), slug: slugify(name), active: true }]); }
  toggleCategory(id: number) { this.categories.update(l => l.map(c => (c.id === id ? { ...c, active: !c.active } : c))); }
  removeCategory(id: number): string | null {
    if (this.products().some(p => p.categoryId === id)) return 'This category has products. Deactivate it instead.';
    if (this.subcategories().some(s => s.categoryId === id)) return 'Remove its subcategories first.';
    this.categories.update(l => l.filter(c => c.id !== id)); return null;
  }
  addSub(categoryId: number, name: string) { this.subcategories.update(l => [...l, { id: this.next(), categoryId, name: name.trim(), active: true }]); }
  toggleSub(id: number) { this.subcategories.update(l => l.map(s => (s.id === id ? { ...s, active: !s.active } : s))); }
  removeSub(id: number): string | null {
    if (this.products().some(p => p.subcategoryId === id)) return 'Products use this subcategory. Deactivate it instead.';
    this.subcategories.update(l => l.filter(s => s.id !== id)); return null;
  }
  addAttribute(name: string, values: string[]) { this.attributes.update(l => [...l, { id: this.next(), name: name.trim(), values }]); }
  removeAttribute(id: number) { this.attributes.update(l => l.filter(a => a.id !== id)); }
  addColor(name: string, hex: string) { this.colors.update(l => [...l, { id: this.next(), name: name.trim(), hex }]); }
  removeColor(id: number): string | null {
    const c = this.colors().find(x => x.id === id);
    if (c && this.products().some(p => p.variants.some(x => x.color === c.name))) return 'This color is used by product variants.';
    this.colors.update(l => l.filter(x => x.id !== id)); return null;
  }
}