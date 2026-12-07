import { Component, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminInventory, MoveReason, REASON_LABEL } from '../../../core/services/admin-inventory';
import { AdminAuthService } from '../../../core/services/admin-auth';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { fdatetime } from '../shared/admin-format';

const IN_REASONS: MoveReason[] = ['purchase', 'return', 'adjustment'];
const OUT_REASONS: MoveReason[] = ['damage', 'adjustment', 'sale'];

@Component({
  selector: 'app-admin-inventory',
  imports: [AdminPageHeader, AdminTabs],
  template: `
<app-admin-page-header title="Inventory" eyebrow="Stock" subtitle="Every change is recorded in the stock ledger with a reason." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm"
    [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
@if (inv.error()) { <div class="mb-gutter-lg p-gutter-md rounded-sm bg-error/10 text-error font-body text-body-sm">{{ inv.error() }}</div> }
<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

@switch (tab()) {
  @case ('overview') {
    <div class="mb-gutter-lg"><input type="search" placeholder="Search product, color or SKU" [value]="q()" (input)="q.set($any($event.target).value)" [class]="inp + ' max-w-md w-full'"></div>
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden"><div class="overflow-x-auto admin-scroll">
      <table class="w-full min-w-[640px] text-left">
        <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
          <th class="px-gutter-lg py-gutter-sm">Fabric</th><th class="px-gutter-lg py-gutter-sm">SKU</th>
          @for (w of activeWh(); track w.id) { <th class="px-gutter-lg py-gutter-sm text-right">{{ w.name }}</th> }
          <th class="px-gutter-lg py-gutter-sm text-right">Total</th></tr></thead>
        <tbody>
          @for (r of filtered(); track r.variantId) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md"><span class="flex items-center gap-gutter-sm"><span class="w-4 h-4 rounded-full border border-light-outline-variant" [style.background]="r.hex"></span>
                <span><span class="font-label text-label-md block">{{ r.product }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ r.color }}</span></span></span></td>
              <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ r.sku }}</td>
              @for (w of activeWh(); track w.id) { <td class="px-gutter-lg py-gutter-md text-right tabular-nums">{{ inv.whStock(r.variantId, w.id) }}</td> }
              <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ r.stock }}
                @if (r.stock === 0) { <span class="ml-1 px-1.5 py-0.5 rounded-sm bg-error/15 text-error font-label text-label-sm uppercase">Out</span> }
                @else if (r.stock <= low) { <span class="ml-1 px-1.5 py-0.5 rounded-sm bg-taupe-gold/40 font-label text-label-sm uppercase">Low</span> }</td>
            </tr>
          } @empty { <tr><td colspan="9" class="px-gutter-lg py-gutter-xl text-center text-light-on-surface-variant">No stock rows match.</td></tr> }
        </tbody>
      </table></div></div>
  }

  @case ('adjustments') {
    <div class="grid lg:grid-cols-3 gap-gutter-lg">
      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
        <h2 class="font-headline text-title-lg">Adjust stock</h2>
        <div><label [class]="lbl">Fabric and color</label>
          <select (change)="adjVariant.set(+$any($event.target).value)" [class]="inp + ' w-full'">
            <option value="0">Select</option>
            @for (r of inv.rows(); track r.variantId) { <option [value]="r.variantId" [selected]="r.variantId === adjVariant()">{{ r.product }} - {{ r.color }} ({{ r.sku }})</option> }
          </select></div>
        <div><label [class]="lbl">Warehouse</label>
          <select (change)="adjWh.set(+$any($event.target).value)" [class]="inp + ' w-full'">
            @for (w of activeWh(); track w.id) { <option [value]="w.id" [selected]="w.id === adjWh()">{{ w.name }}</option> }
          </select>
          @if (adjVariant()) { <span class="font-body text-body-sm text-light-on-surface-variant">In this warehouse now: {{ inv.whStock(adjVariant(), adjWh()) }} suits</span> }</div>
        <div class="grid grid-cols-2 gap-gutter-sm">
          <div><label [class]="lbl">Action</label>
            <select (change)="setDir($any($event.target).value)" [class]="inp + ' w-full'">
              <option value="in" [selected]="dir() === 'in'">Add stock</option><option value="out" [selected]="dir() === 'out'">Remove stock</option></select></div>
          <div><label [class]="lbl">Quantity (suits)</label>
            <input type="number" min="1" [value]="qty()" (input)="qty.set(+$any($event.target).value || 0)" [class]="inp + ' w-full'"></div>
        </div>
        <div><label [class]="lbl">Reason</label>
          <select (change)="reason.set($any($event.target).value)" [class]="inp + ' w-full'">
            @for (r of reasons(); track r) { <option [value]="r" [selected]="r === reason()">{{ label[r] }}</option> }
          </select></div>
        <div><label [class]="lbl">Note</label>
          <input type="text" [value]="note()" (input)="note.set($any($event.target).value)" placeholder="Required for adjustment and damage" [class]="inp + ' w-full'"></div>
        <button type="button" (click)="doAdjust()" [disabled]="!canAdjust" class="h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Save adjustment</button>
      </section>

      <section class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
        <h2 class="font-headline text-title-lg p-gutter-lg border-b border-light-outline-variant">Stock ledger <span class="font-body text-body-sm text-light-on-surface-variant">(latest 30)</span></h2>
        <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[620px] text-left">
          <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant">
            <th class="px-gutter-lg py-gutter-sm">When</th><th class="px-gutter-lg py-gutter-sm">Item</th><th class="px-gutter-lg py-gutter-sm">Reason</th>
            <th class="px-gutter-lg py-gutter-sm text-right">Change</th><th class="px-gutter-lg py-gutter-sm">By</th></tr></thead>
          <tbody>
            @for (m of ledger(); track m.id) {
              <tr class="border-t border-light-outline-variant">
                <td class="px-gutter-lg py-gutter-md font-body text-body-sm whitespace-nowrap">{{ fdatetime(m.at) }}</td>
                <td class="px-gutter-lg py-gutter-md font-body text-body-sm"><span class="font-label text-label-md block">{{ m.product }} - {{ m.color }}</span>{{ whName(m.warehouseId) }}</td>
                <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ label[m.reason] }}@if (m.note) { <span class="block text-light-on-surface-variant">{{ m.note }}</span> }</td>
                <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums" [class.text-success]="m.delta > 0" [class.text-error]="m.delta < 0">{{ m.delta > 0 ? '+' : '' }}{{ m.delta }}</td>
                <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ m.by }}</td>
              </tr>
            }
          </tbody></table></div>
      </section>
    </div>
  }

  @case ('low-stock') {
    <p class="font-body text-body-sm text-light-on-surface-variant mb-gutter-md">Showing colors with {{ low }} suits or fewer.</p>
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden"><div class="overflow-x-auto admin-scroll">
      <table class="w-full min-w-[520px] text-left">
        <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
          <th class="px-gutter-lg py-gutter-sm">Fabric</th><th class="px-gutter-lg py-gutter-sm">SKU</th><th class="px-gutter-lg py-gutter-sm text-right">Stock</th><th></th></tr></thead>
        <tbody>
          @for (r of lowRows(); track r.variantId) {
            <tr class="border-t border-light-outline-variant">
              <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ r.product }} - {{ r.color }}</td>
              <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ r.sku }}</td>
              <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums" [class.text-error]="r.stock === 0">{{ r.stock === 0 ? 'Out of stock' : r.stock }}</td>
              <td class="px-gutter-lg py-gutter-md text-right"><button type="button" (click)="restock(r.variantId)" class="font-label text-label-md underline">Add stock</button></td>
            </tr>
          } @empty { <tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center text-light-on-surface-variant">Nothing is running low.</td></tr> }
        </tbody></table></div></div>
  }

  @case ('warehouses') {
    <div class="grid lg:grid-cols-2 gap-gutter-lg">
      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded">
        <h2 class="font-headline text-title-lg p-gutter-lg border-b border-light-outline-variant">Warehouses</h2>
        <div class="flex flex-wrap gap-gutter-sm p-gutter-lg border-b border-light-outline-variant">
          <input type="text" placeholder="Name" [value]="whNameIn()" (input)="whNameIn.set($any($event.target).value)" [class]="inp + ' flex-1 min-w-[140px]'">
          <input type="text" placeholder="City" [value]="whCity()" (input)="whCity.set($any($event.target).value)" [class]="inp + ' flex-1 min-w-[120px]'">
          <button type="button" (click)="addWh()" [disabled]="!canAdjust" class="px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Add</button>
        </div>
        @for (w of inv.warehouses(); track w.id) {
          <div class="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-light-outline-variant last:border-0">
            <span><span class="font-label text-label-md block">{{ w.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ w.city }} &middot; {{ inv.whTotal(w.id) }} suits</span></span>
            <button type="button" (click)="toggleWh(w.id)" [disabled]="!canAdjust" class="abtn" [class.abtn-success]="!w.active">{{ w.active ? 'Deactivate' : 'Activate' }}</button>
          </div>
        }
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
        <h2 class="font-headline text-title-lg">Transfer stock</h2>
        <div><label [class]="lbl">Fabric and color</label>
          <select (change)="trVariant.set(+$any($event.target).value)" [class]="inp + ' w-full'">
            <option value="0">Select</option>
            @for (r of inv.rows(); track r.variantId) { <option [value]="r.variantId">{{ r.product }} - {{ r.color }} ({{ r.sku }})</option> }
          </select></div>
        <div class="grid grid-cols-2 gap-gutter-sm">
          <div><label [class]="lbl">From</label>
            <select (change)="trFrom.set(+$any($event.target).value)" [class]="inp + ' w-full'">
              <option value="0">Select</option>@for (w of activeWh(); track w.id) { <option [value]="w.id">{{ w.name }}</option> }</select></div>
          <div><label [class]="lbl">To</label>
            <select (change)="trTo.set(+$any($event.target).value)" [class]="inp + ' w-full'">
              <option value="0">Select</option>@for (w of activeWh(); track w.id) { <option [value]="w.id">{{ w.name }}</option> }</select></div>
        </div>
        <div><label [class]="lbl">Quantity (suits)</label>
          <input type="number" min="1" [value]="trQty()" (input)="trQty.set(+$any($event.target).value || 0)" [class]="inp + ' w-full'"></div>
        <button type="button" (click)="doTransfer()" [disabled]="!canAdjust" class="h-11 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">Transfer</button>
      </section>
    </div>
  }
}`,
})
export class AdminInventoryPage {
  inv = inject(AdminInventory);
  private router = inject(Router);
  private qp = toSignal(inject(ActivatedRoute).queryParamMap);
  fdatetime = fdatetime; label = REASON_LABEL;
  private auth = inject(AdminAuthService);
  get canAdjust() { return this.auth.can('inventory.adjust'); }
  get low() { return this.inv.low(); }
  inp = 'h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';
  tabs: AdminTab[] = [
    { key: 'overview', label: 'Overview' }, { key: 'adjustments', label: 'Stock adjustments' },
    { key: 'low-stock', label: 'Low stock' }, { key: 'warehouses', label: 'Warehouses' },
  ];

  tab = signal('overview'); q = signal('');
  notice = signal(''); isError = signal(false);
  adjVariant = signal(0); adjWh = signal(0); dir = signal<'in' | 'out'>('in'); qty = signal(1); reason = signal<MoveReason>('purchase'); note = signal('');
  trVariant = signal(0); trFrom = signal(0); trTo = signal(0); trQty = signal(1);
  whNameIn = signal(''); whCity = signal('');

  activeWh = computed(() => this.inv.warehouses().filter(w => w.active));
  reasons = computed(() => (this.dir() === 'in' ? IN_REASONS : OUT_REASONS));
  ledger = computed(() => this.inv.movements());
  lowRows = computed(() => this.inv.rows().filter(r => r.stock <= this.inv.low()).sort((a, b) => a.stock - b.stock));
  filtered = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.inv.rows().filter(r => !q || (r.product + ' ' + r.color + ' ' + r.sku).toLowerCase().includes(q));
  });

  constructor() {
    effect(() => { const v = this.qp()?.get('variant'); if (v) this.adjVariant.set(+v); });
    effect(() => { if (!this.adjWh()) { const w = this.activeWh()[0]; if (w) this.adjWh.set(w.id); } });
    if (isPlatformBrowser(inject(PLATFORM_ID))) { this.inv.load(); }
  }

  whName(id: number) { return this.inv.warehouses().find(w => w.id === id)?.name ?? '-'; }
  private say(err: string | null, ok: string) { this.isError.set(!!err); this.notice.set(err ?? ok); }

  setDir(d: string) { this.dir.set(d as 'in' | 'out'); this.reason.set(this.reasons()[0]); }
  restock(variantId: number) { this.router.navigate([], { queryParams: { tab: 'adjustments', variant: variantId } }); }

  async doAdjust() {
    const n = Math.abs(this.qty()) * (this.dir() === 'out' ? -1 : 1);
    const err = await this.inv.adjust(this.adjVariant(), this.adjWh(), n, this.reason(), this.note());
    this.say(err, 'Stock updated and recorded in the ledger.');
    if (!err) { this.note.set(''); this.qty.set(1); }
  }
  async doTransfer() {
    const err = await this.inv.transfer(this.trVariant(), this.trFrom(), this.trTo(), this.trQty(), '');
    this.say(err, 'Stock transferred.');
  }
  async addWh() {
    if (!this.whNameIn().trim()) { this.say('Enter a warehouse name.', ''); return; }
    const err = await this.inv.addWarehouse(this.whNameIn(), this.whCity());
    if (!err) { this.whNameIn.set(''); this.whCity.set(''); }
    this.say(err, 'Warehouse added.');
  }
  async toggleWh(id: number) { this.say(await this.inv.toggleWarehouse(id), 'Warehouse updated.'); }
}