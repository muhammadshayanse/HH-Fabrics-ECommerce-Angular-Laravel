import { Component, inject, signal } from '@angular/core';
import { AdminCatalog } from '../../../core/services/admin-catalog';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { ConfirmDialog } from '../shared/confirm-dialog';

type Kind = 'category' | 'sub' | 'attribute' | 'color';

@Component({
  selector: 'app-admin-categories',
  imports: [AdminPageHeader, AdminTabs, ConfirmDialog],
  template: `
<app-admin-page-header title="Catalog setup" eyebrow="Catalog" subtitle="Categories, subcategories, attributes and the color library." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm bg-taupe-gold/25 font-body text-body-sm flex items-center justify-between gap-gutter-md">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded">
  @switch (tab()) {
    @case ('categories') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant">
        <input type="text" placeholder="New category name" [value]="name()" (input)="name.set($any($event.target).value)" (keyup.enter)="addCategory()" [class]="inp">
        <button type="button" (click)="addCategory()" [class]="btn">Add category</button>
      </div>
      <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[520px] text-left">
        <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant"><th class="px-gutter-lg py-gutter-sm">Name</th><th class="px-gutter-lg py-gutter-sm">Products</th><th class="px-gutter-lg py-gutter-sm">Status</th><th></th></tr></thead>
        <tbody>
          @for (c of cat.categories(); track c.id) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md"><span class="font-label text-label-md block">{{ c.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">/{{ c.slug }}</span></td>
              <td class="px-gutter-lg py-gutter-md tabular-nums">{{ count(c.id) }}</td>
              <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="c.active ? 'bg-success/20 text-success' : 'bg-light-surface-container text-light-on-surface-variant'">{{ c.active ? 'Active' : 'Hidden' }}</span></td>
              <td class="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                <button type="button" (click)="cat.toggleCategory(c.id)" class="abtn mr-2" [class.abtn-success]="!c.active">{{ c.active ? 'Hide' : 'Show' }}</button>
                <button type="button" (click)="ask('category', c.id, c.name)" class="abtn abtn-danger">Delete</button></td>
            </tr>
          }
        </tbody></table></div>
    }
    @case ('subcategories') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant">
        <select (change)="subCat.set(+$any($event.target).value)" [class]="inp">
          @for (c of cat.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
        </select>
        <input type="text" placeholder="New subcategory name" [value]="name()" (input)="name.set($any($event.target).value)" (keyup.enter)="addSub()" [class]="inp">
        <button type="button" (click)="addSub()" [class]="btn">Add subcategory</button>
      </div>
      <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[520px] text-left">
        <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant"><th class="px-gutter-lg py-gutter-sm">Name</th><th class="px-gutter-lg py-gutter-sm">Category</th><th class="px-gutter-lg py-gutter-sm">Status</th><th></th></tr></thead>
        <tbody>
          @for (s of cat.subcategories(); track s.id) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ s.name }}</td>
              <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ cat.categoryName(s.categoryId) }}</td>
              <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="s.active ? 'bg-success/20 text-success' : 'bg-light-surface-container text-light-on-surface-variant'">{{ s.active ? 'Active' : 'Hidden' }}</span></td>
              <td class="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                <button type="button" (click)="cat.toggleSub(s.id)" class="abtn mr-2" [class.abtn-success]="!s.active">{{ s.active ? 'Hide' : 'Show' }}</button>
                <button type="button" (click)="ask('sub', s.id, s.name)" class="abtn abtn-danger">Delete</button></td>
            </tr>
          }
        </tbody></table></div>
    }
    @case ('attributes') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant">
        <input type="text" placeholder="Attribute (e.g. Weave)" [value]="name()" (input)="name.set($any($event.target).value)" [class]="inp">
        <input type="text" placeholder="Values, comma separated" [value]="values()" (input)="values.set($any($event.target).value)" [class]="inp">
        <button type="button" (click)="addAttribute()" [class]="btn">Add attribute</button>
      </div>
      <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[520px] text-left">
        <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant"><th class="px-gutter-lg py-gutter-sm">Attribute</th><th class="px-gutter-lg py-gutter-sm">Values</th><th></th></tr></thead>
        <tbody>
          @for (a of cat.attributes(); track a.id) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ a.name }}</td>
              <td class="px-gutter-lg py-gutter-md"><div class="flex flex-wrap gap-1">
                @for (v of a.values; track v) { <span class="px-2 py-0.5 rounded-sm bg-light-secondary-container font-label text-label-sm">{{ v }}</span> }</div></td>
              <td class="px-gutter-lg py-gutter-md text-right"><button type="button" (click)="ask('attribute', a.id, a.name)" class="abtn abtn-danger">Delete</button></td>
            </tr>
          }
        </tbody></table></div>
    }
    @case ('colors') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant items-center">
        <input type="text" placeholder="Color name" [value]="name()" (input)="name.set($any($event.target).value)" (keyup.enter)="addColor()" [class]="inp">
        <input type="color" [value]="hex()" (input)="hex.set($any($event.target).value)" aria-label="Pick color" class="w-12 h-11 p-1 bg-white border border-light-outline-variant rounded-sm">
        <button type="button" (click)="addColor()" [class]="btn">Add color</button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-md p-gutter-lg">
        @for (c of cat.colors(); track c.id) {
          <div class="flex items-center gap-gutter-sm p-gutter-sm border border-light-outline-variant rounded-sm">
            <span class="w-9 h-9 rounded-full border border-light-outline-variant shrink-0" [style.background]="c.hex"></span>
            <span class="flex-1 min-w-0"><span class="font-label text-label-md block truncate">{{ c.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ c.hex }}</span></span>
            <button type="button" aria-label="Delete color" (click)="ask('color', c.id, c.name)" class="text-error"><span class="material-symbols-outlined text-[20px]">delete</span></button>
          </div>
        }
      </div>
    }
  }
</div>

<app-confirm-dialog [(open)]="dlg" title="Delete this item?" [message]="'Delete ' + target().label + '? This cannot be undone.'" confirmLabel="Delete" [danger]="true" (confirmed)="run()" />`,
})
export class AdminCategories {
  cat = inject(AdminCatalog);
  inp = 'h-11 px-gutter-md flex-1 min-w-[180px] bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  btn = 'px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md';
  tabs: AdminTab[] = [
    { key: 'categories', label: 'Categories' }, { key: 'subcategories', label: 'Subcategories' },
    { key: 'attributes', label: 'Attributes' }, { key: 'colors', label: 'Colors' },
  ];
  tab = signal('categories');
  name = signal(''); values = signal(''); hex = signal('#3b2f2a'); subCat = signal(0);
  notice = signal('');
  dlg = signal(false); target = signal<{ kind: Kind; id: number; label: string }>({ kind: 'category', id: 0, label: '' });

  count(id: number) { return this.cat.products().filter(p => p.categoryId === id).length; }
  private clear() { this.name.set(''); this.values.set(''); }

  addCategory() {
    const n = this.name().trim();
    if (!n) return;
    if (this.cat.categories().some(c => c.name.toLowerCase() === n.toLowerCase())) { this.notice.set('That category already exists.'); return; }
    this.cat.addCategory(n); this.clear(); this.notice.set('Category added.');
  }
  addSub() {
    const n = this.name().trim(), c = this.subCat() || this.cat.categories()[0]?.id || 0;
    if (!n || !c) return;
    this.cat.addSub(c, n); this.clear(); this.notice.set('Subcategory added.');
  }
  addAttribute() {
    const n = this.name().trim();
    const vals = this.values().split(',').map(s => s.trim()).filter(Boolean);
    if (!n || !vals.length) { this.notice.set('Enter an attribute name and at least one value.'); return; }
    this.cat.addAttribute(n, vals); this.clear(); this.notice.set('Attribute added.');
  }
  addColor() {
    const n = this.name().trim();
    if (!n) return;
    if (this.cat.colors().some(c => c.name.toLowerCase() === n.toLowerCase())) { this.notice.set('That color already exists.'); return; }
    this.cat.addColor(n, this.hex()); this.clear(); this.notice.set('Color added.');
  }

  ask(kind: Kind, id: number, label: string) { this.target.set({ kind, id, label }); this.dlg.set(true); }
  run() {
    const { kind, id } = this.target();
    let err: string | null = null;
    if (kind === 'category') err = this.cat.removeCategory(id);
    else if (kind === 'sub') err = this.cat.removeSub(id);
    else if (kind === 'color') err = this.cat.removeColor(id);
    else this.cat.removeAttribute(id);
    this.notice.set(err ?? 'Deleted.');
  }
}