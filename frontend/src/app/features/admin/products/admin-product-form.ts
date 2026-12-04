import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminCatalog, AdminProduct, AdminVariant } from '../../../core/services/admin-catalog';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-product-form',
  imports: [RouterLink, AdminPageHeader, AdminTabs],
  template: `
<app-admin-page-header [title]="isNew() ? 'Add product' : p().name || 'Edit product'" eyebrow="Catalog">
  <a routerLink="/admin/products" class="inline-flex items-center px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Back</a>
  <button type="button" (click)="save()" class="px-gutter-lg h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Save product</button>
</app-admin-page-header>

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm bg-taupe-gold/25 font-body text-body-sm flex items-center justify-between gap-gutter-md">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
@if (errors().length) {
  <ul class="mb-gutter-lg p-gutter-md rounded-sm bg-error/10 text-error font-body text-body-sm list-disc pl-gutter-xl">
    @for (e of errors(); track e) { <li>{{ e }}</li> }
  </ul>
}

<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

@if (tab() === 'details') {
  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <section class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg grid sm:grid-cols-2 gap-gutter-md">
      <div class="sm:col-span-2"><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Product name</label>
        <input type="text" [value]="p().name" (input)="set('name', $any($event.target).value)" [class]="inp"></div>
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Category</label>
        <select (change)="setCategory(+$any($event.target).value)" [class]="inp">
          @for (c of cat.categories(); track c.id) { <option [value]="c.id" [selected]="c.id === p().categoryId">{{ c.name }}</option> }
        </select></div>
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Subcategory</label>
        <select (change)="set('subcategoryId', $any($event.target).value ? +$any($event.target).value : null)" [class]="inp">
          <option value="">None</option>
          @for (s of subs(); track s.id) { <option [value]="s.id" [selected]="s.id === p().subcategoryId">{{ s.name }}</option> }
        </select></div>
      <div class="sm:col-span-2"><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Description</label>
        <textarea rows="4" [value]="p().description" (input)="set('description', $any($event.target).value)"
          class="w-full px-gutter-md py-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></textarea></div>
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Composition</label>
        <input type="text" [value]="p().composition" (input)="set('composition', $any($event.target).value)" [class]="inp">
        <span class="font-body text-body-sm text-light-on-surface-variant">Keep "To be confirmed" until the supplier confirms.</span></div>
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Season</label>
        <input type="text" [value]="p().season" (input)="set('season', $any($event.target).value)" [class]="inp"></div>
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Width</label>
        <input type="text" [value]="p().width" (input)="set('width', $any($event.target).value)" [class]="inp"></div>
    </section>

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Price per suit (4.5 m), Rs.</label>
        <input type="number" min="0" [value]="p().price" (input)="set('price', +$any($event.target).value || 0)" [class]="inp">
        <span class="font-body text-body-sm text-light-on-surface-variant">Double suit (9 m): {{ rs(p().price * 2) }}</span></div>
      <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Status</label>
        <select (change)="set('status', $any($event.target).value)" [class]="inp">
          <option value="draft" [selected]="p().status === 'draft'">Draft (hidden)</option>
          <option value="active" [selected]="p().status === 'active'">Active (visible)</option>
        </select></div>
      <div class="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm">
        <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Product photos</span>
        <p class="font-body text-body-sm text-light-on-surface-variant">Photos har color ke saath add hoti hain (JPG, PNG, WebP). Pehli photo main hoti hai.</p>
        <button type="button" (click)="tab.set('variants')" class="inline-flex items-center justify-center gap-2 h-11 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">
          <span class="material-symbols-outlined text-[20px]">add_photo_alternate</span>Add photos
        </button>
      </div>    </section>
  </div>
} @else {
  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded">
    <div class="flex items-center justify-between p-gutter-lg border-b border-light-outline-variant">
      <h2 class="font-headline text-title-lg">Variants &amp; stock <span class="font-body text-body-sm text-light-on-surface-variant">({{ totalStock() }} suits)</span></h2>
      <button type="button" (click)="addVariant()" class="inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">
        <span class="material-symbols-outlined text-[18px]">add</span>Add color</button>
    </div>
    <div class="overflow-x-auto admin-scroll">
      <table class="w-full min-w-[980px] text-left">
        <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant">
          <th class="px-gutter-lg py-gutter-sm">Color</th><th class="px-gutter-lg py-gutter-sm">SKU</th>
          <th class="px-gutter-lg py-gutter-sm">Stock</th><th class="px-gutter-lg py-gutter-sm">Price</th><th class="px-gutter-lg py-gutter-sm">Photos (first = main)</th><th></th></tr></thead>
        <tbody>
          @for (x of p().variants; track x.id; let i = $index) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-sm"><div class="flex items-center gap-gutter-sm">
                <span class="w-6 h-6 rounded-full border border-light-outline-variant shrink-0" [style.background]="x.hex"></span>
                <select (change)="pickColor(i, $any($event.target).value)" class="h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
                  <option value="">Select</option>
                  @for (c of cat.colors(); track c.id) { <option [value]="c.name" [selected]="c.name === x.color">{{ c.name }}</option> }
                </select></div></td>
              <td class="px-gutter-lg py-gutter-sm"><input type="text" [value]="x.sku" (input)="setVariant(i, { sku: $any($event.target).value })" placeholder="BR-BLK-45" class="w-40 h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></td>
              <td class="px-gutter-lg py-gutter-sm"><input type="number" min="0" [value]="x.stock" (input)="setVariant(i, { stock: +$any($event.target).value || 0 })" class="w-24 h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></td>
              <td class="px-gutter-lg py-gutter-sm"><input type="number" min="0" [value]="x.price" (input)="setVariant(i, { price: +$any($event.target).value || 0 })" class="w-28 h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></td>
              <td class="px-gutter-lg py-gutter-sm"><div class="flex items-center gap-gutter-xs flex-wrap w-[260px]">
                @for (img of x.images ?? []; track $index; let k = $index) {
                  <div class="relative">
                    <button type="button" (click)="makeMain(i, k)" [attr.title]="k === 0 ? 'Main photo' : 'Make main photo'" [class]="'block w-12 h-12 rounded-sm overflow-hidden border-2 ' + (k === 0 ? 'border-taupe-gold' : 'border-light-outline-variant hover:border-light-primary')">
                      <img [src]="img" alt="Color photo" class="w-full h-full object-cover"></button>
                    <button type="button" aria-label="Remove photo" (click)="removePhoto(i, k)" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-error text-white flex items-center justify-center"><span class="material-symbols-outlined text-[14px]">close</span></button>
                  </div>
                }
                @if ((x.images ?? []).length < maxPhotos) {
                  <label class="w-12 h-12 rounded-sm border border-dashed border-light-outline flex items-center justify-center cursor-pointer hover:border-light-primary text-light-on-surface-variant" title="Add photos (JPG, PNG, WebP)">
                    <span class="material-symbols-outlined text-[20px]">add_photo_alternate</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple class="sr-only" (change)="addPhotos(i, $event)"></label>
                }
              </div></td>              <td class="px-gutter-lg py-gutter-sm text-right"><button type="button" aria-label="Remove variant" (click)="removeVariant(i)" class="text-error"><span class="material-symbols-outlined">delete</span></button></td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">No colors yet. Add the first one.</td></tr>
          }
        </tbody>
      </table>
    </div>
  </section>
}`,
})
export class AdminProductForm {
  cat = inject(AdminCatalog);
  private router = inject(Router);
  private pm = toSignal(inject(ActivatedRoute).paramMap);
  rs = rs;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  tabs: AdminTab[] = [{ key: 'details', label: 'Details' }, { key: 'variants', label: 'Variants & stock' }];

  tab = signal('details');
  p = signal<AdminProduct>(this.cat.blank());
  notice = signal(''); errors = signal<string[]>([]);

  isNew = computed(() => (this.pm()?.get('id') ?? 'new') === 'new');
  subs = computed(() => this.cat.subcategories().filter(s => s.categoryId === this.p().categoryId));
  totalStock = computed(() => this.p().variants.reduce((s, v) => s + v.stock, 0));

  constructor() {
    effect(() => {
      const id = this.pm()?.get('id') ?? 'new';
      untracked(() => {
        const found = id === 'new' ? null : this.cat.product(+id);
        this.p.set(found ? structuredClone(found) : this.cat.blank());
        this.errors.set([]);
      });
    });
  }

  set<K extends keyof AdminProduct>(k: K, val: AdminProduct[K]) { this.p.update(x => ({ ...x, [k]: val })); }
  setCategory(id: number) { this.p.update(x => ({ ...x, categoryId: id, subcategoryId: null })); }

  addVariant() {
    const nv: AdminVariant = { id: -Date.now(), sku: '', color: '', hex: '#cccccc', stock: 0, price: this.p().price };
    this.p.update(x => ({ ...x, variants: [...x.variants, nv] }));
  }
  setVariant(i: number, patch: Partial<AdminVariant>) {
    this.p.update(x => ({ ...x, variants: x.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  }
  pickColor(i: number, name: string) {
    const c = this.cat.colors().find(x => x.name === name);
    this.setVariant(i, { color: name, hex: c?.hex ?? '#cccccc' });
  }
  removeVariant(i: number) { this.p.update(x => ({ ...x, variants: x.variants.filter((_, k) => k !== i) })); }

  readonly maxPhotos = 4;

  async addPhotos(i: number, ev: Event) {
    const input = ev.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (!files.length) return;
    const cur = this.p().variants[i].images ?? [];
    const room = this.maxPhotos - cur.length;
    const msgs: string[] = [];
    if (room <= 0) { this.errors.set(['Maximum ' + this.maxPhotos + ' photos per color.']); return; }
    const added: string[] = [];
    for (const f of files.slice(0, room)) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { msgs.push(f.name + ': only JPG, PNG or WebP allowed.'); continue; }
      if (f.size > 8 * 1024 * 1024) { msgs.push(f.name + ': larger than 8 MB.'); continue; }
      try { added.push(await this.shrink(f)); } catch { msgs.push(f.name + ': could not be read.'); }
    }
    if (files.length > room) msgs.push('Only ' + this.maxPhotos + ' photos per color; extra files skipped.');
    if (added.length) this.setVariant(i, { images: [...cur, ...added] });
    this.errors.set(msgs);
  }

  // Mock mode: photo chhoti karke (max 800px, JPEG) browser mein save hoti hai.
  // Laravel aane par ye /api/v1/admin/products/:id/images upload se badal jayega.
  private shrink(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 800 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        const g = c.getContext('2d');
        if (!g) { URL.revokeObjectURL(url); reject(new Error('canvas')); return; }
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('read')); };
      img.src = url;
    });
  }

  removePhoto(i: number, k: number) {
    const cur = this.p().variants[i].images ?? [];
    this.setVariant(i, { images: cur.filter((_, n) => n !== k) });
  }
  makeMain(i: number, k: number) {
    if (k === 0) return;
    const cur = [...(this.p().variants[i].images ?? [])];
    const [pick] = cur.splice(k, 1);
    cur.unshift(pick);
    this.setVariant(i, { images: cur });
  }

  save() {
    const p = this.p(), errs: string[] = [];
    if (!p.name.trim()) errs.push('Product name is required.');
    if (!p.categoryId) errs.push('Choose a category.');
    if (p.price <= 0) errs.push('Price per suit must be more than zero.');
    const seen = new Set<string>();
    p.variants.forEach((v, i) => {
      const n = i + 1, sku = v.sku.trim().toLowerCase();
      if (!v.color) errs.push('Variant ' + n + ': choose a color.');
      if (!sku) errs.push('Variant ' + n + ': SKU is required.');
      else if (seen.has(sku)) errs.push('Variant ' + n + ': SKU "' + v.sku + '" is repeated.');
      else if (this.cat.skuTaken(v.sku, p.id)) errs.push('Variant ' + n + ': SKU "' + v.sku + '" is used by another product.');
      seen.add(sku);
    });
    this.errors.set(errs);
    if (errs.length) return;
    const wasNew = this.isNew();
    const saved = this.cat.saveProduct(p);
    this.notice.set('Product saved.');
    if (wasNew) this.router.navigate(['/admin/products', saved.id]);
  }
}