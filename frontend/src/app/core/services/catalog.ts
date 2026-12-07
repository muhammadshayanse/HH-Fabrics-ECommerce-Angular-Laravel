import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs';
import { Category, Product } from '../models/catalog';

// Backend tayyar hone par useMock = false karein.
export const API = { useMock: true, mockOrders: false, mockAuth: false, mockCatalog: false, base: 'http://localhost:8000/api/v1' };

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private http = inject(HttpClient);

  categories() {
    return this.http.get<Category[]>(`${API.base}/categories`);
  }

  products(categorySlug?: string) {
    return this.http.get<Product[]>(`${API.base}/products`).pipe(
      map(list => (categorySlug ? list.filter(p => p.categorySlug === categorySlug) : list)));
  }

  product(slug: string) {
    return this.products().pipe(map(list => list.find(p => p.slug === slug)));
  }
}