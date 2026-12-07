import { Component, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminCatalog, AdminProduct, AdminVariant, ProductBody, ProductResult } from '../../../core/services/admin-catalog';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-product-form',
  imports: [RouterLink, AdminPageHeader, AdminTabs, ConfirmDialog],
  template: `
<app-admin-page-header [title]="isNew() ? 'Add product' : (p().name || 'Edit product')" eyebrow="Catalog">
  <a routerLink="/admin/products" class="inline-flex items-center px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Back</a>
  <button type="button" (click)="save()" [disabled]="busy() || loading() || notFound()" class="px-gutter-lg h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-60">{{ busy() ? 'Saving...' : 'Save product' }}</button>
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

@if (notFound()) {
  <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">This product was not found. <a routerLink="/admin/products" class="underline">Back to products</a></p>
} @else if (loading()) {
  <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">Loading...</p>
} @else {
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
          <input type="number" min="1" [value]="p().price" (input)="set('price', +$any($event.target).value || 0)" [class]="inp">
          <span class="font-body text-body-sm text-light-on-surface-variant">Double suit (9 m): {{ rs(p().price * 2) }}</span></div>
        <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant">Status</label>
          <select (change)="set('status', $any($event.target).value)" [class]="inp">
            <option value="draft" [selected]="p().status === 'draft'">Draft (hidden)</option>
            <option value="active" [selected]="p().status === 'active'">Active (visible)</option>
          </select></div>
        <div class="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm">
          <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Product photos</span>
          @if (isNew()) {
            <p class="font-body text-body-sm text-light-on-surface-variant">Save the product first. Then you can add photos for each color.</p>
          } @else {
            <p class="font-body text-body-sm text-light-on-surface-variant">Photos are added for each color (JPG, PNG, WebP). The first photo is the main one.</p>
            <button type="button" (click)="tab.set('variants')" class="inline-flex items-center justify-center gap-2 h-11 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">
              <span class="material-symbols-outlined text-[20px]">add_photo_alternate</span>Add photos
            </button>
          }
        </div>
      </section>
    </div>
  } @else {
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded">
      <div class="flex items-center justify-between p-gutter-lg border-b border-light-outline-variant">
        <h2 class="font-headline text-title-lg">Variants &amp; stock <span class="font-body text-body-sm text-light-on-surface-variant">({{ totalStock() }} suits)</span></h2>
        <button type="button" (click)="addVariant()" class="inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">
          <span class="material-symbols-outlined text-[18px]">add</span>Add color</button>
      </div>
      <p class="px-gutter-lg pt-gutter-md font-body text-body-sm text-light-on-surface-variant">Stock is read-only here. Change it from <a routerLink="/admin/inventory" class="underline">Inventory</a>.
        @if (isNew()) { Photos can be added after the product is saved. }</p>
      <div class="overflow-x-auto admin-scroll">
        <table class="w-full min-w-[1020px] text-left">
          <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant">
            <th class="px-gutter-lg py-gutter-sm">Color</th><th class="px-gutter-lg py-gutter-sm">SKU</th>
            <th class="px-gutter-lg py-gutter-sm">Stock</th><th class="px-gutter-lg py-gutter-sm">Price</th>
            <th class="px-gutter-lg py-gutter-sm">Active</th><th class="px-gutter-lg py-gutter-sm">Photos (first = main)</th><th></th></tr></thead>
          <tbody>
            @for (x of p().variants; track x.id; let i = $index) {
              <tr class="border-t border-light-outline-variant">
                <td class="px-gutter-lg py-gutter-sm"><div class="flex items-center gap-gutter-sm">
                  <span class="w-6 h-6 rounded-full border border-light-outline-variant shrink-0" [style.background]="x.hex"></span>
                  @if (x.id > 0) {
                    <span class="font-label text-label-md">{{ x.color }}</span>
                  } @else {
                    <select (change)="pickColor(i, +$any($event.target).value)" class="h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
                      <option value="0">Select</option>
                      @for (c of colorsFor(i); track c.id) { <option [value]="c.id" [selected]="c.id === x.colorId">{{ c.name }}</option> }
                    </select>
                  }
                </div></td>
                <td class="px-gutter-lg py-gutter-sm"><input type="text" [value]="x.sku" (input)="setVariant(i, { sku: $any($event.target).value })" placeholder="BR-BLK-45" class="w-40 h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></td>
                <td class="px-gutter-lg py-gutter-sm font-label text-label-md tabular-nums">{{ x.id > 0 ? x.stock : 0 }}</td>
                <td class="px-gutter-lg py-gutter-sm"><input type="number" min="1" [value]="x.price" (input)="setVariant(i, { price: +$any($event.target).value || 0 })" class="w-28 h-10 px-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></td>
                <td class="px-gutter-lg py-gutter-sm"><input type="checkbox" [checked]="x.active" (change)="setVariant(i, { active: $any($event.target).checked })" aria-label="Active" class="w-5 h-5"></td>
                <td class="px-gutter-lg py-gutter-sm">
                  @if (x.id > 0) {
                    <div class="flex items-center gap-gutter-xs flex-wrap w-[260px]">
                      @for (img of x.images; track img.id; let k = $index) {
                        <div class="relative">
                          <button type="button" (click)="makeMain(i, k)" [attr.title]="k === 0 ? 'Main photo' : 'Make main photo'" [class]="'block w-12 h-12 rounded-sm overflow-hidden border-2 ' + (k === 0 ? 'border-taupe-gold' : 'border-light-outline-variant hover:border-light-primary')">
                            <img [src]="img.url" [alt]="img.alt || 'Color photo'" class="w-full h-full object-cover"></button>
                          <button type="button" aria-label="Remove photo" (click)="removePhoto(img.id)" class="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-error text-white flex items-center justify-center"><span class="material-symbols-outlined text-[14px]">close</span></button>
                        </div>
                      }
                      @if (x.images.length < maxPhotos) {
                        <label class="w-12 h-12 rounded-sm border border-dashed border-light-outline flex items-center justify-center cursor-pointer hover:border-light-primary text-light-on-surface-variant" title="Add photos (JPG, PNG, WebP)">
                          <span class="material-symbols-outlined text-[20px]">add_photo_alternate</span>
                          <input type="file" accept="image/jpeg,image/png,image/webp" multiple class="sr-only" (change)="addPhotos(i, $event)"></label>
                      }
                    </div>
                  } @else {
                    <span class="font-body text-body-sm text-light-on-surface-variant">Save the product first</span>
                  }
                </td>
                <td class="px-gutter-lg py-gutter-sm text-right"><button type="button" aria-label="Remove color" (click)="removeVariant(i)" class="text-error"><span class="material-symbols-outlined">delete</span></button></td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">No colors yet. Add the first one.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  }
}

<app-confirm-dialog [(open)]="dlg" title="Delete this color?" [message]="'Delete ' + target().label + ' from this product? Its photos will be removed too.'" confirmLabel="Delete" [danger]="true" (confirmed)="runDelete()" />`,
})
export class AdminProductForm {
  cat = inject(AdminCatalog);
  private router = inject(Router);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private pm = toSignal(inject(ActivatedRoute).paramMap);
  rs = rs;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  tabs: AdminTab[] = [{ key: 'details', label: 'Details' }, { key: 'variants', label: 'Variants & stock' }];
  readonly maxPhotos = 4;

  tab = signal('details');
  p = signal<AdminProduct>(this.blank());
  private saved: AdminProduct | null = null;
  notice = signal(''); errors = signal<string[]>([]);
  busy = signal(false); loading = signal(false); notFound = signal(false);
  dlg = signal(false); target = signal<{ index: number; label: string }>({ index: -1, label: '' });

  isNew = computed(() => (this.pm()?.get('id') ?? 'new') === 'new');
  subs = computed(() => this.cat.subcategories().filter(s => s.categoryId === this.p().categoryId));
  totalStock = computed(() => this.p().variants.reduce((s, v) => s + (v.id > 0 ? v.stock : 0), 0));

  constructor() {
    effect(() => {
      const id = this.pm()?.get('id') ?? 'new';
      untracked(() => { void this.load(id); });
    });
  }

  private blank(): AdminProduct {
    return {
      id: 0, slug: '', name: '', categoryId: this.cat.categories()[0]?.id ?? 0, subcategoryId: null, description: '',
      composition: 'To be confirmed', season: 'All season', width: 'To be confirmed', price: 4850, status: 'draft', variants: [],
    };
  }

  private async load(id: string) {
    if (!this.browser) return;
    this.loading.set(true); this.errors.set([]); this.notFound.set(false);
    if (!this.cat.categories().length) await this.cat.loadMeta();
    if (id === 'new') {
      this.saved = null; this.p.set(this.blank());
    } else {
      const found = await this.cat.loadProduct(+id);
      if (found) { this.saved = structuredClone(found); this.p.set(structuredClone(found)); }
      else { this.saved = null; this.notFound.set(true); }
    }
    this.loading.set(false);
  }

  set<K extends keyof AdminProduct>(k: K, val: AdminProduct[K]) { this.p.update(x => ({ ...x, [k]: val })); }
  setCategory(id: number) { this.p.update(x => ({ ...x, categoryId: id, subcategoryId: null })); }

  // ---------- variants ----------
  addVariant() {
    const nv: AdminVariant = { id: -Date.now(), sku: '', colorId: 0, color: '', hex: '#cccccc', price: this.p().price, active: true, stock: 0, images: [] };
    this.p.update(x => ({ ...x, variants: [...x.variants, nv] }));
  }
  setVariant(i: number, patch: Partial<AdminVariant>) {
    this.p.update(x => ({ ...x, variants: x.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));
  }
  colorsFor(i: number) {
    const used = new Set(this.p().variants.filter((_, k) => k !== i).map(v => v.colorId));
    return this.cat.colors().filter(c => !used.has(c.id));
  }
  pickColor(i: number, colorId: number) {
    const c = this.cat.colors().find(x => x.id === colorId);
    this.setVariant(i, { colorId, color: c?.name ?? '', hex: c?.hex ?? '#cccccc' });
  }
  removeVariant(i: number) {
    const v = this.p().variants[i];
    if (!v) return;
    if (v.id <= 0) { this.p.update(x => ({ ...x, variants: x.variants.filter((_, k) => k !== i) })); return; }
    this.target.set({ index: i, label: v.color || v.sku }); this.dlg.set(true);
  }
  async runDelete() {
    const v = this.p().variants[this.target().index];
    if (!v || v.id <= 0 || this.busy()) return;
    this.busy.set(true);
    const r = await this.cat.deleteVariant(v.id);
    this.busy.set(false);
    if (r.product) {
      const drop = (l: AdminVariant[]) => l.filter(x => x.id !== v.id);
      this.p.update(x => ({ ...x, variants: drop(x.variants) }));
      if (this.saved) this.saved = { ...this.saved, variants: drop(this.saved.variants) };
      this.errors.set([]); this.notice.set('Color removed.');
    } else { this.errors.set([r.error ?? 'Could not delete this color.']); }
  }

  // ---------- photos ----------
  private syncImages(server: AdminProduct) {
    const merge = (list: AdminVariant[]) => list.map(v => {
      const s = server.variants.find(x => x.id === v.id);
      return s ? { ...v, images: s.images, stock: s.stock } : v;
    });
    this.p.update(x => ({ ...x, variants: merge(x.variants) }));
    if (this.saved) this.saved = { ...this.saved, variants: merge(this.saved.variants) };
  }
  private async photoAct(fn: () => Promise<ProductResult>, ok: string) {
    if (this.busy()) return;
    this.busy.set(true);
    const r = await fn();
    this.busy.set(false);
    if (r.product) { this.syncImages(r.product); this.errors.set([]); this.notice.set(ok); }
    else { this.errors.set([r.error ?? 'Something went wrong.']); }
  }
  removePhoto(imageId: number) { return this.photoAct(() => this.cat.deleteImage(imageId), 'Photo removed.'); }
  makeMain(i: number, k: number) {
    if (k === 0) return;
    const v = this.p().variants[i];
    if (!v) return;
    const ids = v.images.map(x => x.id);
    const [pick] = ids.splice(k, 1);
    ids.unshift(pick);
    return this.photoAct(() => this.cat.reorderImages(v.id, ids), 'Main photo changed.');
  }

  async addPhotos(i: number, ev: Event) {
    const input = ev.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    const v = this.p().variants[i];
    if (!files.length || !v || v.id <= 0 || this.busy()) return;
    const room = this.maxPhotos - v.images.length;
    if (room <= 0) { this.errors.set(['Maximum ' + this.maxPhotos + ' photos per color.']); return; }
    const msgs: string[] = [];
    const ok: File[] = [];
    for (const f of files.slice(0, room)) {
      if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { msgs.push(f.name + ': only JPG, PNG or WebP allowed.'); continue; }
      if (f.size > 8 * 1024 * 1024) { msgs.push(f.name + ': larger than 8 MB.'); continue; }
      try { ok.push(await this.shrink(f)); } catch { msgs.push(f.name + ': could not be read.'); }
    }
    if (files.length > room) msgs.push('Only ' + this.maxPhotos + ' photos per color; extra files were skipped.');
    this.errors.set(msgs);
    if (ok.length) await this.photoAct(() => this.cat.uploadImages(v.id, ok), ok.length + (ok.length === 1 ? ' photo added.' : ' photos added.'));
  }

  // Bhejne se pehle photo 1600px tak chhoti (WebP), taake site tez rahe.
  private shrink(f: File): Promise<File> {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        const x = c.getContext('2d');
        if (!x) { reject(new Error('canvas')); return; }
        x.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => {
          if (!b) { reject(new Error('blob')); return; }
          const ext = b.type === 'image/webp' ? 'webp' : 'png';
          resolve(new File([b], f.name.replace(/\.[^.]+$/, '') + '.' + ext, { type: b.type }));
        }, 'image/webp', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('bad image')); };
      img.src = url;
    });
  }

  // ---------- save ----------
  private validate(p: AdminProduct): string[] {
    const errs: string[] = [];
    if (!p.name.trim()) errs.push('Product name is required.');
    if (!p.categoryId) errs.push('Choose a category.');
    if (!Number.isFinite(p.price) || p.price < 1) errs.push('Price per suit must be at least Rs. 1.');
    const skus = new Set<string>(); const colors = new Set<number>();
    p.variants.forEach((v, i) => {
      const n = i + 1, sku = v.sku.trim().toLowerCase();
      if (!v.colorId) errs.push('Color ' + n + ': choose a color.');
      else if (colors.has(v.colorId)) errs.push('Color ' + n + ': this color is already added.');
      else colors.add(v.colorId);
      if (!sku) errs.push('Color ' + n + ': SKU is required.');
      else if (skus.has(sku)) errs.push('Color ' + n + ': SKU "' + v.sku + '" is repeated.');
      else skus.add(sku);
      if (!Number.isFinite(v.price) || v.price < 1) errs.push('Color ' + n + ': price must be at least Rs. 1.');
    });
    if (p.status === 'active' && !p.variants.some(v => v.active)) errs.push('Add at least one active color before publishing.');
    return errs;
  }

  async save() {
    if (this.busy()) return;
    const p = this.p();
    const errs = this.validate(p);
    this.errors.set(errs); this.notice.set('');
    if (errs.length) return;
    this.busy.set(true);
    const body: ProductBody = {
      name: p.name.trim(), categoryId: p.categoryId, subcategoryId: p.subcategoryId, description: p.description,
      composition: p.composition, season: p.season, width: p.width, price: Math.round(p.price), status: p.status,
    };

    if (this.isNew()) {
      const r = await this.cat.createProduct({ ...body, variants: p.variants.map(v => ({ colorId: v.colorId, sku: v.sku.trim(), price: Math.round(v.price) })) });
      this.busy.set(false);
      if (r.product) {
        this.notice.set('Product created. Open the Variants tab to add photos for each color.');
        await this.router.navigate(['/admin/products', r.product.id]);
      } else { this.errors.set([r.error ?? 'Could not save the product.']); }
      return;
    }

    // Edit: pehle colors (taake publish ho sake), phir product ki details.
    let err: string | null = null;
    for (const v of p.variants) {
      if (v.id <= 0) {
        const r = await this.cat.addVariant(p.id, { colorId: v.colorId, sku: v.sku.trim(), price: Math.round(v.price) });
        if (r.error) { err = (v.color || v.sku) + ': ' + r.error; break; }
      } else {
        const s = this.saved?.variants.find(x => x.id === v.id);
        if (s && (s.sku !== v.sku.trim() || s.price !== Math.round(v.price) || s.active !== v.active)) {
          const r = await this.cat.updateVariant(v.id, { sku: v.sku.trim(), price: Math.round(v.price), active: v.active });
          if (r.error) { err = (v.color || v.sku) + ': ' + r.error; break; }
        }
      }
    }
    if (!err) { const up = await this.cat.updateProduct(p.id, body); err = up.error; }

    const fresh = await this.cat.loadProduct(p.id);
    this.busy.set(false);
    if (fresh) {
      this.saved = structuredClone(fresh);
      if (!err) {
        this.p.set(structuredClone(fresh));
      } else {
        // Kuch hissa save ho chuka ho sakta hai: jo colors ban gaye unhein asli id de do, baqi edits rehne do.
        const merged = p.variants.map(v => {
          if (v.id > 0) { const f = fresh.variants.find(x => x.id === v.id); return f ? { ...v, images: f.images, stock: f.stock } : v; }
          return fresh.variants.find(x => x.colorId === v.colorId) ?? v;
        });
        this.p.set({ ...p, variants: merged });
      }
    }
    if (err) this.errors.set([err]); else this.notice.set('Product saved.');
  }
}