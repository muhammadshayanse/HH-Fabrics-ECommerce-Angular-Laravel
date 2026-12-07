import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminCatalog } from '../../../core/services/admin-catalog';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { ConfirmDialog } from '../shared/confirm-dialog';

type Kind = 'category' | 'sub' | 'color';

@Component({
  selector: 'app-admin-categories',
  imports: [AdminPageHeader, AdminTabs, ConfirmDialog],
  template: `
<app-admin-page-header title="Catalog setup" eyebrow="Catalog" subtitle="Categories, subcategories and the color library." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded">
  @switch (tab()) {
    @case ('categories') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant">
        <input type="text" placeholder="New category name" [value]="name()" (input)="name.set($any($event.target).value)" (keyup.enter)="addCategory()" [class]="inp">
        <button type="button" (click)="addCategory()" [disabled]="busy()" [class]="btn">Add category</button>
      </div>
      <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[520px] text-left">
        <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant"><th class="px-gutter-lg py-gutter-sm">Name</th><th class="px-gutter-lg py-gutter-sm">Products</th><th class="px-gutter-lg py-gutter-sm">Status</th><th></th></tr></thead>
        <tbody>
          @for (c of cat.categories(); track c.id) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md"><span class="font-label text-label-md block">{{ c.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">/{{ c.slug }}</span></td>
              <td class="px-gutter-lg py-gutter-md tabular-nums">{{ c.products }}</td>
              <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="c.active ? 'bg-success/20 text-success' : 'bg-light-surface-container text-light-on-surface-variant'">{{ c.active ? 'Active' : 'Hidden' }}</span></td>
              <td class="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                <button type="button" (click)="toggleCategory(c.id, !c.active)" [disabled]="busy()" class="abtn mr-2" [class.abtn-success]="!c.active">{{ c.active ? 'Hide' : 'Show' }}</button>
                <button type="button" (click)="ask('category', c.id, c.name)" [disabled]="busy()" class="abtn abtn-danger">Delete</button></td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">No categories yet.</td></tr>
          }
        </tbody></table></div>
    }
    @case ('subcategories') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant">
        <select (change)="subCat.set(+$any($event.target).value)" [class]="inp">
          @for (c of cat.categories(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
        </select>
        <input type="text" placeholder="New subcategory name" [value]="name()" (input)="name.set($any($event.target).value)" (keyup.enter)="addSub()" [class]="inp">
        <button type="button" (click)="addSub()" [disabled]="busy()" [class]="btn">Add subcategory</button>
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
                <button type="button" (click)="toggleSub(s.id, !s.active)" [disabled]="busy()" class="abtn mr-2" [class.abtn-success]="!s.active">{{ s.active ? 'Hide' : 'Show' }}</button>
                <button type="button" (click)="ask('sub', s.id, s.name)" [disabled]="busy()" class="abtn abtn-danger">Delete</button></td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">No subcategories yet.</td></tr>
          }
        </tbody></table></div>
    }
    @case ('colors') {
      <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant items-center">
        <input type="text" placeholder="Color name" [value]="name()" (input)="name.set($any($event.target).value)" (keyup.enter)="addColor()" [class]="inp">
        <input type="color" [value]="hex()" (input)="hex.set($any($event.target).value)" aria-label="Pick color" class="w-12 h-11 p-1 bg-white border border-light-outline-variant rounded-sm">
        <button type="button" (click)="addColor()" [disabled]="busy()" [class]="btn">Add color</button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-md p-gutter-lg">
        @for (c of cat.colors(); track c.id) {
          <div class="flex items-center gap-gutter-sm p-gutter-sm border border-light-outline-variant rounded-sm">
            <span class="w-9 h-9 rounded-full border border-light-outline-variant shrink-0" [style.background]="c.hex"></span>
            <span class="flex-1 min-w-0"><span class="font-label text-label-md block truncate">{{ c.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ c.hex }}</span></span>
            <button type="button" aria-label="Delete color" (click)="ask('color', c.id, c.name)" [disabled]="busy()" class="text-error"><span class="material-symbols-outlined text-[20px]">delete</span></button>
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
  btn = 'px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-60';
  tabs: AdminTab[] = [
    { key: 'categories', label: 'Categories' }, { key: 'subcategories', label: 'Subcategories' }, { key: 'colors', label: 'Colors' },
  ];
  tab = signal('categories');
  name = signal(''); hex = signal('#3b2f2a'); subCat = signal(0);
  notice = signal(''); isError = signal(false); busy = signal(false);
  dlg = signal(false); target = signal<{ kind: Kind; id: number; label: string }>({ kind: 'category', id: 0, label: '' });

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.cat.loadMeta().then(() => { if (this.cat.error()) this.say(this.cat.error(), true); });
    }
  }

  private say(msg: string, err: boolean) { this.isError.set(err); this.notice.set(msg); }

  private async act(fn: () => Promise<string | null>, ok: string): Promise<boolean> {
    if (this.busy()) return false;
    this.busy.set(true);
    const err = await fn();
    this.busy.set(false);
    this.say(err ?? ok, !!err);
    return !err;
  }

  async addCategory() {
    const n = this.name().trim();
    if (!n) return;
    if (this.cat.categories().some(c => c.name.toLowerCase() === n.toLowerCase())) { this.say('That category already exists.', true); return; }
    if (await this.act(() => this.cat.addCategory(n), 'Category added.')) this.name.set('');
  }
  async addSub() {
    const n = this.name().trim(), c = this.subCat() || this.cat.categories()[0]?.id || 0;
    if (!n || !c) return;
    if (await this.act(() => this.cat.addSub(c, n), 'Subcategory added.')) this.name.set('');
  }
  async addColor() {
    const n = this.name().trim();
    if (!n) return;
    if (this.cat.colors().some(c => c.name.toLowerCase() === n.toLowerCase())) { this.say('That color already exists.', true); return; }
    if (await this.act(() => this.cat.addColor(n, this.hex()), 'Color added.')) this.name.set('');
  }
  toggleCategory(id: number, active: boolean) { return this.act(() => this.cat.setCategoryActive(id, active), active ? 'Category is visible again.' : 'Category hidden.'); }
  toggleSub(id: number, active: boolean) { return this.act(() => this.cat.setSubActive(id, active), active ? 'Subcategory is visible again.' : 'Subcategory hidden.'); }

  ask(kind: Kind, id: number, label: string) { this.target.set({ kind, id, label }); this.dlg.set(true); }
  async run() {
    const { kind, id } = this.target();
    const fn = kind === 'category' ? () => this.cat.removeCategory(id) : kind === 'sub' ? () => this.cat.removeSub(id) : () => this.cat.removeColor(id);
    await this.act(fn, 'Deleted.');
  }
}