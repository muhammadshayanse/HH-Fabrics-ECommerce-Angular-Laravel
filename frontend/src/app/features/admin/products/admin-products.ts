import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminCatalog, AdminProduct, LOW_STOCK } from '../../../core/services/admin-catalog';
import { AdminPageHeader } from '../shared/page-header';
import { rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-products',
  imports: [RouterLink, AdminPageHeader],
  template: `
<app-admin-page-header title="Products" eyebrow="Catalog" [subtitle]="cat.total() + ' products'">
  <a routerLink="/admin/products/new" class="abtn abtn-primary h-10">
    <span class="material-symbols-outlined text-[18px]">add</span>Add product</a>
</app-admin-page-header>

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
@if (cat.error()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm bg-error/10 text-error font-body text-body-sm">{{ cat.error() }}</div>
}

<div class="flex flex-wrap gap-gutter-md mb-gutter-lg">
  <input type="search" placeholder="Search name or SKU" [value]="q()" (input)="onSearch($any($event.target).value)"
    class="flex-1 min-w-[200px] h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
  <select (change)="onCat(+$any($event.target).value)" class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="0">All categories</option>
    @for (c of cat.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
  </select>
  <select (change)="onStatus($any($event.target).value)" class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="">All statuses</option><option value="active">Active</option><option value="draft">Draft</option>
  </select>
</div>

<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
  <div class="overflow-x-auto admin-scroll">
    <table class="w-full min-w-[760px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Product</th><th class="px-gutter-lg py-gutter-sm">Category</th>
        <th class="px-gutter-lg py-gutter-sm">Colors</th><th class="px-gutter-lg py-gutter-sm text-right">Stock (suits)</th>
        <th class="px-gutter-lg py-gutter-sm text-right">Price</th><th class="px-gutter-lg py-gutter-sm">Status</th><th class="px-gutter-lg py-gutter-sm"></th></tr></thead>
      <tbody>
        @for (p of cat.products(); track p.id) {
          <tr class="border-t border-light-outline-variant hover:bg-light-surface-container-low">
            <td class="px-gutter-lg py-gutter-md"><div class="flex items-center gap-gutter-sm">
              @if (thumb(p); as t) { <img [src]="t" [alt]="p.name" class="w-10 h-10 rounded-sm object-cover border border-light-outline-variant shrink-0"> }
              <div><a [routerLink]="['/admin/products', p.id]" class="font-label text-label-md hover:underline">{{ p.name }}</a>
                <span class="block font-body text-body-sm text-light-on-surface-variant">/{{ p.slug }}</span></div></div></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ cat.categoryName(p.categoryId) }}</td>
            <td class="px-gutter-lg py-gutter-md"><div class="flex gap-1">
              @for (x of p.variants; track x.id) { <span class="w-5 h-5 rounded-full border border-light-outline-variant" [style.background]="x.hex" [title]="x.color"></span> }
            </div></td>
            <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ stock(p) }}
              @if (low(p) > 0) { <span class="ml-1 px-1.5 py-0.5 rounded-sm bg-error/15 text-error font-label text-label-sm uppercase">{{ low(p) }} low</span> }</td>
            <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(p.price) }}</td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase"
              [class]="p.status === 'active' ? 'bg-success/20 text-success' : 'bg-light-surface-container text-light-on-surface-variant'">{{ p.status }}</span></td>
            <td class="px-gutter-lg py-gutter-md"><div class="flex items-center justify-end gap-2">
              <a [routerLink]="['/admin/products', p.id]" class="abtn"><span class="material-symbols-outlined">edit</span>Edit</a>
              <button type="button" (click)="toggle(p)" [disabled]="busy()" class="abtn min-w-[7rem]" [class.abtn-success]="p.status !== 'active'">
                {{ p.status === 'active' ? 'Deactivate' : 'Activate' }}</button></div></td>
          </tr>
        } @empty {
          <tr><td colspan="7" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">{{ cat.loading() ? 'Loading...' : 'No products match.' }}</td></tr>
        }
      </tbody>
    </table>
  </div>
</div>

@if (cat.lastPage() > 1) {
  <div class="flex items-center justify-center gap-gutter-md mt-gutter-lg">
    <button type="button" class="abtn" [disabled]="page() <= 1" (click)="go(page() - 1)">Previous</button>
    <span class="font-body text-body-sm">Page {{ page() }} of {{ cat.lastPage() }}</span>
    <button type="button" class="abtn" [disabled]="page() >= cat.lastPage()" (click)="go(page() + 1)">Next</button>
  </div>
}`,
})
export class AdminProducts {
  cat = inject(AdminCatalog);
  rs = rs;
  q = signal(''); catId = signal(0); status = signal(''); page = signal(1);
  notice = signal(''); isError = signal(false); busy = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) { this.cat.loadMeta(); this.reload(); }
  }

  reload() { return this.cat.loadProducts({ search: this.q(), status: this.status(), categoryId: this.catId(), page: this.page() }); }
  onSearch(v: string) { this.q.set(v); this.page.set(1); clearTimeout(this.timer); this.timer = setTimeout(() => this.reload(), 300); }
  onCat(v: number) { this.catId.set(v); this.page.set(1); this.reload(); }
  onStatus(v: string) { this.status.set(v); this.page.set(1); this.reload(); }
  go(p: number) { this.page.set(p); this.reload(); }

  async toggle(p: AdminProduct) {
    if (this.busy()) return;
    this.busy.set(true);
    const err = await this.cat.setStatus(p.id, p.status === 'active' ? 'draft' : 'active');
    this.busy.set(false);
    this.isError.set(!!err);
    this.notice.set(err ?? (p.status === 'active' ? 'Product hidden from the store.' : 'Product is now visible in the store.'));
  }

  thumb(p: AdminProduct): string | null {
    for (const v of p.variants) { if (v.images.length) return v.images[0].url; }
    return null;
  }
  stock(p: AdminProduct) { return p.variants.reduce((s, v) => s + v.stock, 0); }
  low(p: AdminProduct) { return p.variants.filter(v => v.active && v.stock <= LOW_STOCK).length; }
}