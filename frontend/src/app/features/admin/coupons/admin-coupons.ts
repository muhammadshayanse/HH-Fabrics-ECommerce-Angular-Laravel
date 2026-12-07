import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminCouponsApi, Coupon } from '../../../core/services/admin-coupons-api';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { fdate, rs } from '../shared/admin-format';

@Component({
  selector: 'app-admin-coupons',
  imports: [AdminPageHeader, ConfirmDialog],
  template: `
<app-admin-page-header title="Coupons &amp; discounts" eyebrow="Marketing" subtitle="The server re-checks every coupon at checkout. These rules are what you define here." />

@if (notice()) {
  <div class="mb-gutter-lg p-gutter-md rounded-sm flex items-center justify-between gap-gutter-md font-body text-body-sm" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
    <span>{{ notice() }}</span><button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
  </div>
}

<div class="grid lg:grid-cols-3 gap-gutter-lg">
  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md h-fit">
    <h2 class="font-headline text-title-lg">New coupon</h2>
    <div><label [class]="lbl">Code</label><input type="text" [value]="code()" (input)="code.set($any($event.target).value.toUpperCase())" placeholder="WELCOME10" [class]="inp"></div>
    <div class="grid grid-cols-2 gap-gutter-sm">
      <div><label [class]="lbl">Type</label>
        <select (change)="type.set($any($event.target).value)" [class]="inp"><option value="percent" [selected]="type() === 'percent'">Percentage</option><option value="fixed" [selected]="type() === 'fixed'">Fixed amount</option></select></div>
      <div><label [class]="lbl">{{ type() === 'percent' ? 'Percent' : 'Amount (Rs.)' }}</label>
        <input type="number" min="0" [value]="value()" (input)="value.set(+$any($event.target).value || 0)" [class]="inp"></div>
    </div>
    <div><label [class]="lbl">Minimum order (Rs.)</label><input type="number" min="0" [value]="minOrder()" (input)="minOrder.set(+$any($event.target).value || 0)" [class]="inp"></div>
    @if (type() === 'percent') {
      <div><label [class]="lbl">Max discount (Rs., 0 = none)</label><input type="number" min="0" [value]="maxDiscount()" (input)="maxDiscount.set(+$any($event.target).value || 0)" [class]="inp"></div>
    }
    <div class="grid grid-cols-2 gap-gutter-sm">
      <div><label [class]="lbl">Usage limit (0 = unlimited)</label><input type="number" min="0" [value]="limit()" (input)="limit.set(+$any($event.target).value || 0)" [class]="inp"></div>
      <div><label [class]="lbl">Expires</label><input type="date" [value]="expires()" (input)="expires.set($any($event.target).value)" [class]="inp"></div>
    </div>
    <button type="button" (click)="add()" class="h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Create coupon</button>
  </section>

  <div class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[640px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Code</th><th class="px-gutter-lg py-gutter-sm">Discount</th><th class="px-gutter-lg py-gutter-sm">Used</th>
        <th class="px-gutter-lg py-gutter-sm">Expires</th><th class="px-gutter-lg py-gutter-sm">Status</th><th></th></tr></thead>
      <tbody>
        @for (c of ops.coupons(); track c.id) {
          <tr class="border-t border-light-outline-variant">
            <td class="px-gutter-lg py-gutter-md font-label text-label-md">{{ c.code }}<span class="block font-body text-body-sm text-light-on-surface-variant">Min {{ rs(c.minOrder) }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ c.type === 'percent' ? c.value + '%' : rs(c.value) }}
              @if (c.type === 'percent' && c.maxDiscount) { <span class="block text-light-on-surface-variant">up to {{ rs(c.maxDiscount) }}</span> }</td>
            <td class="px-gutter-lg py-gutter-md tabular-nums font-body text-body-sm">{{ c.used }} / {{ c.limit || 'unlimited' }}</td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ c.expires ? fdate(c.expires) : 'No expiry' }}</td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="badge(c).cls">{{ badge(c).text }}</span></td>
            <td class="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
              <button type="button" (click)="toggle(c)" class="abtn mr-2" [class.abtn-success]="!c.active">{{ c.active ? 'Turn off' : 'Turn on' }}</button>
              <button type="button" (click)="ask(c)" class="abtn abtn-danger">Delete</button></td>
          </tr>
        }
      </tbody></table></div>
  </div>
</div>

<app-confirm-dialog [(open)]="dlg" title="Delete coupon?" [message]="'Delete ' + target()?.code + '? This cannot be undone.'" confirmLabel="Delete" [danger]="true" (confirmed)="remove()" />`,
})
export class AdminCoupons {
  ops = inject(AdminCouponsApi);
  rs = rs; fdate = fdate;
  inp = 'w-full h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md';
  lbl = 'font-label text-label-sm uppercase text-light-on-surface-variant block mb-1';
  code = signal(''); type = signal<'percent' | 'fixed'>('percent'); value = signal(10); minOrder = signal(0);
  maxDiscount = signal(0); limit = signal(0); expires = signal('');
  notice = signal(''); isError = signal(false);
  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      this.ops.load().then(() => { if (this.ops.error()) { this.isError.set(true); this.notice.set(this.ops.error()); } });
    }
  }
  dlg = signal(false); target = signal<Coupon | null>(null);

  badge(c: Coupon) {
    if (this.ops.isExpired(c)) return { text: 'Expired', cls: 'bg-light-surface-container text-light-on-surface-variant' };
    if (c.limit && c.used >= c.limit) return { text: 'Used up', cls: 'bg-light-surface-container text-light-on-surface-variant' };
    return c.active ? { text: 'Active', cls: 'bg-success/20 text-success' } : { text: 'Off', cls: 'bg-error/15 text-error' };
  }
  async add() {
    const err = await this.ops.addCoupon({ code: this.code(), type: this.type(), value: this.value(), minOrder: this.minOrder(),
      maxDiscount: this.type() === 'percent' ? this.maxDiscount() : 0, limit: this.limit(), expires: this.expires() });
    this.isError.set(!!err); this.notice.set(err ?? 'Coupon created.');
    if (!err) { this.code.set(''); this.value.set(10); this.minOrder.set(0); this.maxDiscount.set(0); this.limit.set(0); this.expires.set(''); }
  }
  ask(c: Coupon) { this.target.set(c); this.dlg.set(true); }
  async toggle(c: Coupon) {
    const err = await this.ops.toggleCoupon(c.id);
    if (err) { this.isError.set(true); this.notice.set(err); }
  }
  async remove() {
    const c = this.target(); if (!c) return;
    const err = await this.ops.removeCoupon(c.id); this.isError.set(!!err); this.notice.set(err ?? 'Coupon deleted.');
  }
}