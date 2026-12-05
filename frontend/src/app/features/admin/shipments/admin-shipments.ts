import { Component, PLATFORM_ID, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminOrderView, AdminOrdersApi } from '../../../core/services/admin-orders';
import { AdminPageHeader } from '../shared/page-header';
import { AdminTab, AdminTabs } from '../shared/admin-tabs';
import { METHOD_LABEL, fdate, rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-shipments',
  imports: [RouterLink, AdminPageHeader, AdminTabs],
  template: `
<app-admin-page-header title="Shipments" eyebrow="Delivery" subtitle="Assign a courier and tracking number by hand. Courier API comes in a later phase." />

@if (notice() || api.error()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="(isError() || api.error()) ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() || api.error() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}
<app-admin-tabs [tabs]="tabs" [(value)]="tab" />

<div class="flex flex-col gap-gutter-lg">
  @for (o of api.shipments(); track o.id) {
    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
      <div class="flex flex-wrap items-start justify-between gap-gutter-md">
        <div>
          <a [routerLink]="['/admin/orders', o.id]" class="font-label text-label-lg hover:underline">{{ o.id }}</a>
          <span class="ml-gutter-sm px-2 py-0.5 rounded-sm bg-light-secondary-container font-label text-label-sm uppercase">{{ o.delivery }}</span>
          <p class="font-body text-body-sm mt-1">{{ o.customer }} &middot; {{ o.phone }}</p>
          <p class="font-body text-body-sm text-light-on-surface-variant">{{ o.city }}</p>
        </div>
        <div class="text-right font-body text-body-sm text-light-on-surface-variant">{{ fdate(o.createdAt) }}<br>{{ method[o.method] }}<br>
          <span class="font-label text-label-md text-light-on-surface">{{ o.method === 'cod' ? 'Collect ' + rs(o.total) : 'Paid: ' + (o.paymentStatus === 'verified' ? 'verified' : 'not verified') }}</span></div>
      </div>

      @if (tab() !== 'delivered') {
        <div class="grid sm:grid-cols-2 gap-gutter-md mt-gutter-md">
          <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Courier</label>
            <select (change)="setEdit(o.id, 'courier', $any($event.target).value)" [class]="inp">
              <option value="">Select courier</option>
              @for (c of couriers; track c) { <option [value]="c" [selected]="c === courier(o)">{{ c }}</option> }
            </select></div>
          <div><label class="font-label text-label-sm uppercase text-light-on-surface-variant block mb-1">Tracking number</label>
            <input type="text" [value]="track(o)" (input)="setEdit(o.id, 'track', $any($event.target).value)" placeholder="e.g. TCS-77120934" [class]="inp"></div>
        </div>
        <div class="flex flex-wrap gap-gutter-sm mt-gutter-md">
          @if (tab() === 'ready') {
            <button type="button" [disabled]="busy()" (click)="ship(o)" class="px-gutter-lg h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50">Mark as shipped</button>
          } @else {
            <button type="button" [disabled]="busy()" (click)="save(o)" class="px-gutter-md h-10 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors disabled:opacity-50">Save tracking</button>
            <button type="button" [disabled]="busy()" (click)="deliver(o)" class="px-gutter-lg h-10 rounded-sm bg-success text-on-success font-label text-label-md disabled:opacity-50">Mark as delivered</button>
          }
        </div>
      } @else {
        <p class="mt-gutter-md font-body text-body-sm">{{ o.courier }} &middot; <span class="font-label text-label-md">{{ o.tracking }}</span></p>
      }
    </section>
  } @empty {
    <p class="font-body text-body-md text-light-on-surface-variant py-gutter-xl text-center">
      @if (api.loading()) { Loading... } @else if (tab() === 'ready') { No packed orders waiting. Pack orders from the order page first. } @else { Nothing here. }</p>
  }
</div>`,
})
export class AdminShipments {
  api = inject(AdminOrdersApi);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  rs = rs; fdate = fdate; method = METHOD_LABEL;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  couriers = ['TCS', 'Leopards', 'M&P', 'Trax', 'Other'];
  tabs: AdminTab[] = [{ key: 'ready', label: 'Ready to ship' }, { key: 'transit', label: 'In transit' }, { key: 'delivered', label: 'Delivered' }];
  tab = signal('ready');
  edits = signal<Record<string, { courier?: string; track?: string }>>({});
  notice = signal(''); isError = signal(false); busy = signal(false);

  constructor() {
    effect(() => { const t = this.tab(); if (this.browser) untracked(() => this.api.loadShipments(t)); });
  }

  courier(o: AdminOrderView) { return this.edits()[o.id]?.courier ?? o.courier ?? ''; }
  track(o: AdminOrderView) { return this.edits()[o.id]?.track ?? o.tracking ?? ''; }
  setEdit(id: string, k: 'courier' | 'track', v: string) { this.edits.update(m => ({ ...m, [id]: { ...m[id], [k]: v } })); }
  private say(err: string | null, ok: string) { this.isError.set(!!err); this.notice.set(err ?? ok); }
  private refresh() { this.api.loadShipments(this.tab()); }

  async save(o: AdminOrderView) {
    if (!this.courier(o) || !this.track(o).trim()) return this.say('Choose a courier and enter the tracking number.', '');
    this.busy.set(true);
    const err = await this.api.saveShipment(o.id, this.courier(o), this.track(o).trim());
    this.busy.set(false); this.say(err, 'Tracking saved.'); this.refresh();
  }
  async ship(o: AdminOrderView) {
    if (!this.courier(o) || !this.track(o).trim()) return this.say('Choose a courier and enter the tracking number first.', '');
    this.busy.set(true);
    let err = await this.api.saveShipment(o.id, this.courier(o), this.track(o).trim());
    if (!err) err = await this.api.setStatus(o.id, 'shipped');
    this.busy.set(false); this.say(err, o.id + ' marked as shipped.'); this.refresh();
  }
  async deliver(o: AdminOrderView) {
    this.busy.set(true);
    const err = await this.api.setStatus(o.id, 'delivered');
    this.busy.set(false); this.say(err, o.id + ' marked as delivered.'); this.refresh();
  }
}