import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminCatalog, AdminProduct, LOW_STOCK } from '../../../core/services/admin-catalog';
import { AdminPageHeader } from '../shared/page-header';
import { rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-products',
  imports: [RouterLink, AdminPageHeader],
  template: `
<app-admin-page-header title="Products" eyebrow="Catalog" [subtitle]="rows().length + ' of ' + cat.products().length + ' products'">
  <a routerLink="/admin/products/new" class="abtn abtn-primary h-10">
    <span class="material-symbols-outlined text-[18px]">add</span>Add product</a>
</app-admin-page-header>

<div class="flex flex-wrap gap-gutter-md mb-gutter-lg">
  <input type="search" placeholder="Search name or SKU" [value]="q()" (input)="q.set($any($event.target).value)"
    class="flex-1 min-w-[200px] h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
  <select (change)="catId.set(+$any($event.target).value)" class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="0">All categories</option>
    @for (c of cat.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
  </select>
  <select (change)="status.set($any($event.target).value)" class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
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
        @for (p of rows(); track p.id) {
          <tr class="border-t border-light-outline-variant hover:bg-light-surface-container-low">
            <td class="px-gutter-lg py-gutter-md"><a [routerLink]="['/admin/products', p.id]" class="font-label text-label-md hover:underline">{{ p.name }}</a>
              <span class="block font-body text-body-sm text-light-on-surface-variant">/{{ p.slug }}</span></td>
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
              <button type="button" (click)="cat.setProductStatus(p.id, p.status === 'active' ? 'draft' : 'active')" class="abtn min-w-[7rem]" [class.abtn-success]="p.status !== 'active'">
                {{ p.status === 'active' ? 'Deactivate' : 'Activate' }}</button></div></td>
          </tr>
        } @empty {
          <tr><td colspan="7" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">No products match.</td></tr>
        }
      </tbody>
    </table>
  </div>
</div>`,
})
export class AdminProducts {
  cat = inject(AdminCatalog);
  rs = rs;
  q = signal(''); catId = signal(0); status = signal('');

  rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.cat.products().filter(p =>
      (!this.catId() || p.categoryId === this.catId()) && (!this.status() || p.status === this.status()) &&
      (!q || p.name.toLowerCase().includes(q) || p.variants.some(v => v.sku.toLowerCase().includes(q))));
  });
  stock(p: AdminProduct) { return p.variants.reduce((s, v) => s + v.stock, 0); }
  low(p: AdminProduct) { return p.variants.filter(v => v.stock <= LOW_STOCK).length; }
}