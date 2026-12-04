import { Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { CatalogService } from '../../../core/services/catalog';
import { Category, Product } from '../../../core/models/catalog';
import { EmptyState } from '../empty-state/empty-state';
import { ProductCard } from '../product-card/product-card';
import { Skeleton } from '../skeleton/skeleton';
import { Select } from '../select/select';

type Load<T> = { state: 'loading' | 'ok' | 'error'; data: T };
export const slugify = (s: string) => s.toLowerCase().trim().replace(/\s+/g, '-');

@Component({
  selector: 'app-product-listing',
  imports: [ProductCard, Skeleton, EmptyState, Select],
  templateUrl: './product-listing.html',
})
export class ProductListing {
  private catalog = inject(CatalogService);

  category = input<string | null>(null);
  query = input('');
  fixedColor = input('');
  showCategories = input(false);

  cat = signal('');
  prod = signal('');
  color = signal('');
  inStock = signal(false);
  sort = signal('featured');
  sortOptions = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'name', label: 'Name: A to Z' },
  ];

  productsLoad = toSignal(
    this.catalog.products().pipe(
      map(d => ({ state: 'ok', data: d }) as Load<Product[]>),
      catchError(() => of({ state: 'error', data: [] } as Load<Product[]>))),
    { initialValue: { state: 'loading', data: [] } as Load<Product[]> });

  categoriesLoad = toSignal(
    this.catalog.categories().pipe(catchError(() => of([] as Category[]))),
    { initialValue: [] as Category[] });

  categoryChips = computed(() => this.categoriesLoad().filter(c => c.productCount > 0));

  base = computed(() => {
    let list = this.productsLoad().data;
    const c = this.category() ?? (this.cat() || null);
    if (c) list = list.filter(p => p.categorySlug === c);
    const q = this.query().trim().toLowerCase();
    if (q) {
      list = list.filter(p =>
        (p.name + ' ' + p.description + ' ' + p.variants.map(v => v.color).join(' ')).toLowerCase().includes(q));
    }
    const fc = this.fixedColor();
    if (fc) list = list.filter(p => p.variants.some(v => slugify(v.color) === fc));
    return list;
  });

  colorOptions = computed(() => {
    const m = new Map<string, string>();
    for (const p of this.base()) for (const v of p.variants) if (!m.has(v.color)) m.set(v.color, v.hex);
    return [...m].map(([name, hex]) => ({ name, hex })).sort((a, b) => a.name.localeCompare(b.name));
  });

  shown = computed(() => {
    let list = this.base();
    if (this.prod()) list = list.filter(p => p.slug === this.prod());
    const col = this.color();
    const stock = this.inStock();
    if (col || stock) {
      list = list.filter(p => p.variants.some(v =>
        (!col || v.color === col) && (!stock || v.stockSuits > 0)));
    }
    const s = this.sort();
    if (s === 'price-asc') list = [...list].sort((a, b) => a.pricePerSuit - b.pricePerSuit);
    else if (s === 'price-desc') list = [...list].sort((a, b) => b.pricePerSuit - a.pricePerSuit);
    else if (s === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  });

  hasFilters = computed(() => !!(this.prod() || this.color() || this.inStock() || this.cat()));

  catName(slug: string) {
    return this.categoriesLoad().find(c => c.slug === slug)?.name ?? 'Fabric';
  }
  chip(active: boolean) {
    return 'shrink-0 min-h-[40px] px-4 rounded-full font-label text-label-md whitespace-nowrap transition-colors duration-150 ' +
      (active ? 'bg-light-primary text-light-on-primary'
              : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-taupe-gold');
  }
  toggleColor(name: string) { this.color.update(c => (c === name ? '' : name)); }
  setCat(slug: string) { this.cat.set(slug); this.prod.set(''); }
  setSort(e: Event) { this.sort.set((e.target as HTMLSelectElement).value); }
  reset() { this.cat.set(''); this.prod.set(''); this.color.set(''); this.inStock.set(false); this.sort.set('featured'); }
}
