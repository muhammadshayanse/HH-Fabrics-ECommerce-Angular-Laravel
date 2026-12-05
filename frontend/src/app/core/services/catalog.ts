import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, defer, map, of } from 'rxjs';
import { Category, Product } from '../models/catalog';
import { AdminCatalog, AdminProduct } from './admin-catalog';

// Backend tayyar hone par useMock = false karein.
export const API = { useMock: true, mockOrders: false, mockAuth: false, mockCatalog: false, base: 'http://localhost:8000/api/v1' };

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private http = inject(HttpClient);
  private admin = inject(AdminCatalog);

  // Mock mode: admin panel ka data hi storefront ka data hai (sirf Active products).
  private storefrontProducts(): Product[] {
    const cats = this.admin.categories();
    return this.admin.products()
      .filter(p => p.status === 'active')
      .map(p => this.toProduct(p, cats.find(c => c.id === p.categoryId)?.slug ?? ''));
  }

  private toProduct(p: AdminProduct, categorySlug: string): Product {
    return {
      id: p.id, slug: p.slug, name: p.name, brand: 'HH fabrics', categorySlug,
      description: p.description, composition: p.composition, season: p.season, width: p.width,
      pricePerSuit: p.price,
      variants: p.variants.map(x => ({
        id: x.id, sku: x.sku, color: x.color, hex: x.hex,
        stockSuits: x.stock, price: x.price, images: x.images ?? [],
      })),
    };
  }

  categories() {
    if (!API.mockCatalog) return this.http.get<Category[]>(`${API.base}/categories`);
    return this.http.get<Category[]>('/mock/categories.json').pipe(
      catchError(() => of([] as Category[])),
      map(json => {
        const products = this.storefrontProducts();
        return this.admin.categories().filter(c => c.active).map(c => ({
          id: c.id, name: c.name, slug: c.slug,
          image: json.find(j => j.slug === c.slug)?.image ?? '',
          productCount: products.filter(p => p.categorySlug === c.slug).length,
        }));
      }));
  }

  products(categorySlug?: string) {
    const source = API.mockCatalog
      ? defer(() => of(this.storefrontProducts()))
      : this.http.get<Product[]>(`${API.base}/products`);
    return source.pipe(
      map(list => (categorySlug ? list.filter(p => p.categorySlug === categorySlug) : list)));
  }

  product(slug: string) {
    return this.products().pipe(map(list => list.find(p => p.slug === slug)));
  }
}