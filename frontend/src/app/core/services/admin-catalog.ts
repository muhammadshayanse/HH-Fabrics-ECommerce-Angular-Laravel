import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, firstValueFrom } from 'rxjs';
import { API } from './catalog';
import { apiError } from './admin-orders';

export interface AdminImage { id: number; url: string; alt: string | null; }
export interface AdminVariant {
  id: number; sku: string; colorId: number; color: string; hex: string;
  price: number; active: boolean; stock: number; images: AdminImage[];
}
export interface AdminProduct {
  id: number; slug: string; name: string; categoryId: number; subcategoryId: number | null;
  description: string; composition: string; season: string; width: string; price: number;
  status: 'active' | 'draft'; variants: AdminVariant[];
}
export interface AdminCategory { id: number; name: string; slug: string; active: boolean; products: number; }
export interface AdminSubcategory { id: number; categoryId: number; name: string; slug: string; active: boolean; }
export interface AdminColor { id: number; name: string; hex: string; }

export interface ProductBody {
  name: string; categoryId: number; subcategoryId: number | null; description: string;
  composition: string; season: string; width: string; price: number; status: 'active' | 'draft';
  variants?: { colorId: number; sku: string; price: number }[];
}
export interface ProductResult { product: AdminProduct | null; error: string | null; }

export const LOW_STOCK = 5;
export const slugify = (s: string) => s.toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Admin catalog: asli Laravel API (/api/v1/admin/...). Stock yahan sirf padha jata hai (Inventory page se badalta hai).
@Injectable({ providedIn: 'root' })
export class AdminCatalog {
  private http = inject(HttpClient);
  private seq = 0;

  categories = signal<AdminCategory[]>([]);
  subcategories = signal<AdminSubcategory[]>([]);
  colors = signal<AdminColor[]>([]);
  products = signal<AdminProduct[]>([]);
  total = signal(0);
  lastPage = signal(1);
  loading = signal(false);
  error = signal('');

  private u(path: string) { return `${API.base}/admin/${path}`; }

  private async call<T>(req: Observable<T>): Promise<{ data: T | null; error: string | null }> {
    try { return { data: await firstValueFrom(req), error: null }; }
    catch (e) { return { data: null, error: apiError(e) }; }
  }
  private async prod(req: Observable<AdminProduct>): Promise<ProductResult> {
    const r = await this.call(req);
    return { product: r.data, error: r.error };
  }

  categoryName(id: number) { return this.categories().find(c => c.id === id)?.name ?? '-'; }

  // ---------- meta (categories, subcategories, colors) ----------
  async loadMeta() {
    const r = await this.call(this.http.get<{ categories: AdminCategory[]; subcategories: AdminSubcategory[]; colors: AdminColor[] }>(this.u('catalog/meta')));
    if (r.data) {
      this.categories.set(r.data.categories); this.subcategories.set(r.data.subcategories); this.colors.set(r.data.colors);
      this.error.set('');
    } else { this.error.set(r.error ?? ''); }
  }

  private async metaAct<T>(req: Observable<T>): Promise<string | null> {
    const r = await this.call(req);
    if (r.error) return r.error;
    await this.loadMeta();
    return null;
  }
  addCategory(name: string) { return this.metaAct(this.http.post(this.u('categories'), { name })); }
  setCategoryActive(id: number, active: boolean) { return this.metaAct(this.http.put(this.u(`categories/${id}`), { active })); }
  removeCategory(id: number) { return this.metaAct(this.http.delete(this.u(`categories/${id}`))); }
  addSub(categoryId: number, name: string) { return this.metaAct(this.http.post(this.u('subcategories'), { categoryId, name })); }
  setSubActive(id: number, active: boolean) { return this.metaAct(this.http.put(this.u(`subcategories/${id}`), { active })); }
  removeSub(id: number) { return this.metaAct(this.http.delete(this.u(`subcategories/${id}`))); }
  addColor(name: string, hex: string) { return this.metaAct(this.http.post(this.u('colors'), { name, hex })); }
  removeColor(id: number) { return this.metaAct(this.http.delete(this.u(`colors/${id}`))); }

  // ---------- products ----------
  async loadProducts(p: { search: string; status: string; categoryId: number; page: number }) {
    const n = ++this.seq;
    this.loading.set(true); this.error.set('');
    let params = new HttpParams().set('page', String(p.page));
    if (p.search.trim()) params = params.set('search', p.search.trim());
    if (p.status) params = params.set('status', p.status);
    if (p.categoryId) params = params.set('categoryId', String(p.categoryId));
    const r = await this.call(this.http.get<{ products: AdminProduct[]; page: number; lastPage: number; total: number }>(this.u('products'), { params }));
    if (n !== this.seq) return;
    this.loading.set(false);
    if (r.data) { this.products.set(r.data.products); this.total.set(r.data.total); this.lastPage.set(r.data.lastPage); }
    else { this.error.set(r.error ?? ''); this.products.set([]); this.total.set(0); }
  }

  async loadProduct(id: number): Promise<AdminProduct | null> {
    const r = await this.call(this.http.get<AdminProduct>(this.u(`products/${id}`)));
    this.error.set(r.error ?? '');
    return r.data;
  }

  createProduct(body: ProductBody) { return this.prod(this.http.post<AdminProduct>(this.u('products'), body)); }
  updateProduct(id: number, body: ProductBody) { return this.prod(this.http.put<AdminProduct>(this.u(`products/${id}`), body)); }

  async setStatus(id: number, status: 'active' | 'draft'): Promise<string | null> {
    const r = await this.prod(this.http.post<AdminProduct>(this.u(`products/${id}/status`), { status }));
    const p = r.product;
    if (p) { this.products.update(l => l.map(x => (x.id === id ? p : x))); return null; }
    return r.error;
  }

  // ---------- variants ----------
  addVariant(productId: number, body: { colorId: number; sku: string; price: number }) {
    return this.prod(this.http.post<AdminProduct>(this.u(`products/${productId}/variants`), body));
  }
  updateVariant(id: number, body: { sku: string; price: number; active: boolean }) {
    return this.prod(this.http.put<AdminProduct>(this.u(`variants/${id}`), body));
  }
  deleteVariant(id: number) { return this.prod(this.http.delete<AdminProduct>(this.u(`variants/${id}`))); }

  // ---------- photos ----------
  uploadImages(variantId: number, files: File[]) {
    const fd = new FormData();
    for (const f of files) fd.append('images[]', f, f.name);
    return this.prod(this.http.post<AdminProduct>(this.u(`variants/${variantId}/images`), fd));
  }
  deleteImage(imageId: number) { return this.prod(this.http.delete<AdminProduct>(this.u(`images/${imageId}`))); }
  reorderImages(variantId: number, ids: number[]) {
    return this.prod(this.http.post<AdminProduct>(this.u(`variants/${variantId}/images/order`), { ids }));
  }
}