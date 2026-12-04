import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminData } from '../../../core/services/admin-data';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { METHOD_LABEL, ORDER_FLOW, PAY_LABEL, fdatetime, payClass, rs, statusClass } from '../shared/admin-format';

type Pending = 'cancel' | 'verify' | 'reject' | null;

@Component({
  selector: 'app-admin-order-detail',
  imports: [RouterLink, AdminPageHeader, ConfirmDialog],
  template: `
@if (!order()) {
  <app-admin-page-header title="Order not found" eyebrow="Orders" />
  <a routerLink="/admin/orders" class="font-label text-label-md underline">Back to orders</a>
} @else {
  @let o = order()!;
  <app-admin-page-header [title]="o.id" eyebrow="Order" [subtitle]="fdatetime(o.createdAt)">
    <a routerLink="/admin/orders" class="no-print inline-flex items-center px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Back</a>
    <button type="button" (click)="print()" class="no-print inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">
      <span class="material-symbols-outlined text-[18px]">print</span>Print invoice</button>
  </app-admin-page-header>

  @if (notice()) {
    <div class="no-print mb-gutter-lg p-gutter-md rounded-sm bg-taupe-gold/25 font-body text-body-sm flex items-center justify-between gap-gutter-md">
      <span>{{ notice() }}</span>
      <button type="button" aria-label="Dismiss" (click)="notice.set('')"><span class="material-symbols-outlined text-[18px]">close</span></button>
    </div>
  }

  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <div class="lg:col-span-2 flex flex-col gap-gutter-lg">
      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded">
        <h2 class="font-headline text-title-lg p-gutter-lg border-b border-light-outline-variant">Items</h2>
        <div class="overflow-x-auto admin-scroll">
          <table class="w-full min-w-[520px] text-left">
            <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant">
              <th class="px-gutter-lg py-gutter-sm">Fabric</th><th class="px-gutter-lg py-gutter-sm">Length</th>
              <th class="px-gutter-lg py-gutter-sm text-right">Qty</th><th class="px-gutter-lg py-gutter-sm text-right">Amount</th></tr></thead>
            <tbody>
              @for (i of o.items; track i.sku + i.length) {
                <tr class="border-t border-light-outline-variant">
                  <td class="px-gutter-lg py-gutter-md font-body text-body-sm"><span class="font-label text-label-md block">{{ i.name }}</span>{{ i.color }} &middot; {{ i.sku }}</td>
                  <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ i.length === 'double' ? 'Double suit (9 m)' : 'Suit (4.5 m)' }}</td>
                  <td class="px-gutter-lg py-gutter-md text-right tabular-nums">{{ i.qty }}</td>
                  <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(i.price * i.qty) }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="p-gutter-lg border-t border-light-outline-variant flex flex-col gap-1 items-end font-body text-body-md">
          <div class="flex gap-gutter-xl"><span class="text-light-on-surface-variant">Subtotal</span><span class="tabular-nums w-28 text-right">{{ rs(o.subtotal) }}</span></div>
          <div class="flex gap-gutter-xl"><span class="text-light-on-surface-variant">Delivery ({{ o.delivery }})</span><span class="tabular-nums w-28 text-right">{{ o.deliveryFee ? rs(o.deliveryFee) : 'Free' }}</span></div>
          <div class="flex gap-gutter-xl font-label text-label-lg"><span>Total</span><span class="tabular-nums w-28 text-right">{{ rs(o.total) }}</span></div>
        </div>
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-lg">Progress</h2>
        @if (o.status === 'cancelled') {
          <p class="font-body text-body-md text-error">This order was cancelled.</p>
        } @else {
          <ol class="grid grid-cols-5 gap-1 text-center">
            @for (s of flow; track s; let i = $index) {
              <li class="flex flex-col items-center gap-1">
                <span class="w-8 h-8 rounded-full flex items-center justify-center font-label text-label-sm"
                  [class.bg-light-primary]="i <= idx()" [class.text-light-on-primary]="i <= idx()"
                  [class.bg-light-surface-container]="i > idx()" [class.text-light-on-surface-variant]="i > idx()">{{ i + 1 }}</span>
                <span class="font-label text-label-sm uppercase" [class.text-light-on-surface-variant]="i > idx()">{{ s }}</span>
              </li>
            }
          </ol>
        }
        <div class="no-print flex flex-wrap gap-gutter-sm mt-gutter-lg">
          @if (next(); as n) {
            <button type="button" (click)="advance()" class="px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">Mark as {{ n }}</button>
          }
          @if (canCancel()) {
            <button type="button" (click)="ask('cancel')" class="px-gutter-lg h-11 rounded-sm border border-error text-error font-label text-label-md">Cancel order</button>
          }
        </div>
      </section>
    </div>

    <div class="flex flex-col gap-gutter-lg">
      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-sm">Status</h2>
        <span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span>
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-sm">Customer</h2>
        <p class="font-label text-label-md">{{ o.customer }}</p>
        <p class="font-body text-body-sm text-light-on-surface-variant">{{ o.phone }}</p>
        <p class="font-body text-body-sm mt-gutter-sm">{{ o.address }}, {{ o.city }}</p>
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-sm">Payment</h2>
        <p class="font-body text-body-sm mb-gutter-sm">{{ method[o.method] }}</p>
        <span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="payClass(o.paymentStatus)">{{ payLabel[o.paymentStatus] }}</span>
        @if (o.method !== 'cod' && o.paymentStatus === 'awaiting') {
          <p class="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm">Check the transfer in your bank or wallet app before verifying. A screenshot alone is not proof.</p>
          <div class="no-print flex gap-gutter-sm mt-gutter-md">
            <button type="button" (click)="ask('verify')" class="px-gutter-md h-10 rounded-sm bg-success text-on-success font-label text-label-md">Verify</button>
            <button type="button" (click)="ask('reject')" class="px-gutter-md h-10 rounded-sm border border-error text-error font-label text-label-md">Reject</button>
          </div>
        }
      </section>

      <section class="no-print bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-sm">Shipping</h2>
        <label class="font-label text-label-sm uppercase text-light-on-surface-variant">Courier</label>
        <select [value]="courier()" (change)="courier.set($any($event.target).value)" class="w-full h-11 px-gutter-md mb-gutter-sm bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
          <option value="">Select courier</option>
          @for (c of couriers; track c) { <option [value]="c" [selected]="c === courier()">{{ c }}</option> }
        </select>
        <label class="font-label text-label-sm uppercase text-light-on-surface-variant">Tracking number</label>
        <input type="text" [value]="track()" (input)="track.set($any($event.target).value)" placeholder="e.g. TCS-77120934"
          class="w-full h-11 px-gutter-md mb-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md">
        <button type="button" (click)="saveTracking()" class="w-full h-11 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors">Save tracking</button>
      </section>
    </div>
  </div>

  <app-confirm-dialog [(open)]="dlgOpen" [title]="dlgTitle()" [message]="dlgMessage()" [confirmLabel]="dlgLabel()" [danger]="pending() !== 'verify'" (confirmed)="run()" />
}`,
})
export class AdminOrderDetail {
  data = inject(AdminData);
  private pm = toSignal(inject(ActivatedRoute).paramMap);
  rs = rs; fdatetime = fdatetime; statusClass = statusClass; payClass = payClass;
  method = METHOD_LABEL; payLabel = PAY_LABEL; flow = ORDER_FLOW;
  couriers = ['TCS', 'Leopards', 'M&P', 'Trax', 'Other'];

  id = computed(() => this.pm()?.get('id') ?? '');
  order = computed(() => this.data.order(this.id()));
  idx = computed(() => { const o = this.order(); return o ? ORDER_FLOW.indexOf(o.status) : -1; });
  next = computed(() => { const i = this.idx(); return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null; });
  canCancel = computed(() => ['placed', 'confirmed', 'packed'].includes(this.order()?.status ?? ''));

  courier = signal(''); track = signal(''); notice = signal('');
  dlgOpen = signal(false); pending = signal<Pending>(null);

  dlgTitle = computed(() => ({ cancel: 'Cancel this order?', verify: 'Verify payment?', reject: 'Reject payment?' }[this.pending() ?? 'cancel']));
  dlgLabel = computed(() => ({ cancel: 'Cancel order', verify: 'Verify', reject: 'Reject' }[this.pending() ?? 'cancel']));
  dlgMessage = computed(() => ({
    cancel: 'The order will be cancelled and reserved stock released. This cannot be undone.',
    verify: 'Confirm that the money has reached your account. The payment will be marked as verified.',
    reject: 'The payment will be marked as failed. The customer will need to pay again.',
  }[this.pending() ?? 'cancel']));

  constructor() {
    effect(() => { const o = this.order(); this.courier.set(o?.courier ?? ''); this.track.set(o?.tracking ?? ''); });
  }

  print() { window.print(); }
  ask(k: Pending) { this.pending.set(k); this.dlgOpen.set(true); }

  run() {
    const o = this.order(); if (!o) return;
    switch (this.pending()) {
      case 'cancel': this.data.setStatus(o.id, 'cancelled'); this.notice.set('Order cancelled. Stock released.'); break;
      case 'verify': this.data.setPayment(o.id, 'verified'); this.notice.set('Payment verified.'); break;
      case 'reject': this.data.setPayment(o.id, 'failed'); this.notice.set('Payment marked as failed.'); break;
    }
  }

  advance() {
    const o = this.order(), n = this.next(); if (!o || !n) return;
    if (n === 'shipped' && !o.tracking) { this.notice.set('Save the courier and tracking number before marking as shipped.'); return; }
    if (n !== 'confirmed' && o.method !== 'cod' && o.paymentStatus !== 'verified') {
      this.notice.set('Verify the payment before moving this order forward.'); return;
    }
    this.data.setStatus(o.id, n);
    if (n === 'delivered' && o.method === 'cod') this.data.setPayment(o.id, 'verified');
    this.notice.set('Status updated to ' + n + '.');
  }

  saveTracking() {
    const o = this.order(); if (!o) return;
    if (!this.courier() || !this.track().trim()) { this.notice.set('Choose a courier and enter the tracking number.'); return; }
    this.data.setTracking(o.id, this.courier(), this.track().trim());
    this.notice.set('Tracking saved.');
  }
}