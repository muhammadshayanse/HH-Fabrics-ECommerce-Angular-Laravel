import { Component, PLATFORM_ID, computed, effect, inject, signal, untracked } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminOrdersApi } from '../../../core/services/admin-orders';
import { AdminAuthService } from '../../../core/services/admin-auth';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { METHOD_LABEL, ORDER_FLOW, PAY_LABEL, fdatetime, payClass, rs, statusClass } from '../shared/admin-format';

@Component({
  selector: 'app-admin-order-detail',
  imports: [RouterLink, AdminPageHeader, ConfirmDialog],
  template: `
@if (!order()) {
  <app-admin-page-header [title]="api.loading() ? 'Loading...' : 'Order not found'" eyebrow="Orders" />
  @if (api.error()) { <p class="font-body text-body-sm text-error mb-gutter-md">{{ api.error() }}</p> }
  <a routerLink="/admin/orders" class="font-label text-label-md underline">Back to orders</a>
} @else {
  @let o = order()!;
  <app-admin-page-header [title]="o.id" eyebrow="Order" [subtitle]="fdatetime(o.createdAt)">
    <a routerLink="/admin/orders" class="no-print inline-flex items-center px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Back</a>
    <button type="button" (click)="print()" class="no-print inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md">
      <span class="material-symbols-outlined text-[18px]">print</span>Print invoice</button>
  </app-admin-page-header>

  @if (notice()) {
    <div class="no-print mb-gutter-lg p-gutter-md rounded-sm font-body text-body-sm flex items-center justify-between gap-gutter-md" [class]="isError() ? 'bg-error/10 text-error' : 'bg-taupe-gold/25'">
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
          @if (o.discount) {
            <div class="flex gap-gutter-xl"><span class="text-light-on-surface-variant">Discount{{ o.couponCode ? ' (' + o.couponCode + ')' : '' }}</span><span class="tabular-nums w-28 text-right">- {{ rs(o.discount) }}</span></div>
          }
          <div class="flex gap-gutter-xl"><span class="text-light-on-surface-variant">Delivery ({{ o.delivery }})</span><span class="tabular-nums w-28 text-right">{{ o.deliveryFee ? rs(o.deliveryFee) : 'Free' }}</span></div>
          <div class="flex gap-gutter-xl font-label text-label-lg"><span>Total</span><span class="tabular-nums w-28 text-right">{{ rs(o.total) }}</span></div>
        </div>
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-lg">Progress</h2>
        @if (o.status === 'cancelled') {
          <p class="font-body text-body-md text-error">This order was cancelled.{{ o.cancelReason ? ' Reason: ' + o.cancelReason : '' }}</p>
          @if (o.refundDue) { <p class="font-body text-body-sm mt-gutter-sm">A refund is due to the customer (payment was already verified).</p> }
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
            <button type="button" [disabled]="busy()" (click)="advance()" class="px-gutter-lg h-11 rounded-sm bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50">Mark as {{ n }}</button>
          }
          @if (canCancel()) {
            <button type="button" [disabled]="busy()" (click)="dlgOpen.set(true)" class="px-gutter-lg h-11 rounded-sm border border-error text-error font-label text-label-md disabled:opacity-50">Cancel order</button>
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
        <p class="font-body text-body-sm text-light-on-surface-variant">{{ o.phone }}{{ o.email ? ' · ' + o.email : '' }}</p>
        <p class="font-body text-body-sm mt-gutter-sm">{{ o.address }}, {{ o.city }}</p>
        @if (o.notes) { <p class="font-body text-body-sm mt-gutter-sm text-light-on-surface-variant">Note: {{ o.notes }}</p> }
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-sm">Payment</h2>
        <p class="font-body text-body-sm mb-gutter-sm">{{ method[o.method] }}</p>
        <span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="payClass(o.paymentStatus)">{{ payLabel[o.paymentStatus] }}</span>
        @if (pay(); as p) {
          @if (p.reference) { <p class="font-body text-body-sm mt-gutter-sm">Reference: <span class="font-label text-label-md">{{ p.reference }}</span></p> }
          @if (p.notes) { <p class="font-body text-body-sm text-light-on-surface-variant mt-1">Note: {{ p.notes }}</p> }
          @if (p.proofs.length && canPay()) {
            <div class="no-print flex flex-wrap gap-gutter-sm mt-gutter-sm">
              @for (x of p.proofs; track x.id; let i = $index) {
                <button type="button" [disabled]="busy()" (click)="viewProof(p.id, x.id)" class="inline-flex items-center gap-1 px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary disabled:opacity-50">
                  <span class="material-symbols-outlined text-[18px]">image</span>Proof {{ i + 1 }}</button>
              }
            </div>
          }
        }
        @if (o.method !== 'cod' && o.paymentStatus === 'awaiting') {
          <p class="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm">Check the transfer in your bank or wallet app before verifying. A screenshot alone is not proof.</p>
          @if (!canPay()) {
            <p class="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm">Only staff with the payment permission can verify or reject.</p>
          } @else if (payAwaiting()) {
            <div class="no-print flex gap-gutter-sm mt-gutter-md">
              <button type="button" [disabled]="busy()" (click)="openVerify()" class="px-gutter-md h-10 rounded-sm bg-success text-on-success font-label text-label-md disabled:opacity-50">Verify</button>
              <button type="button" [disabled]="busy()" (click)="openReject()" class="px-gutter-md h-10 rounded-sm border border-error text-error font-label text-label-md disabled:opacity-50">Reject</button>
            </div>
          } @else {
            <p class="font-body text-body-sm text-light-on-surface-variant mt-gutter-sm">Waiting for the customer to send the payment reference and proof.</p>
          }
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
        <button type="button" [disabled]="busy()" (click)="saveTracking()" class="w-full h-11 rounded-sm border border-light-primary font-label text-label-md hover:bg-light-primary hover:text-light-on-primary transition-colors disabled:opacity-50">Save tracking</button>
      </section>
    </div>
  </div>

  <app-confirm-dialog [(open)]="dlgOpen" title="Cancel this order?" message="The order will be cancelled and reserved stock released. This cannot be undone." confirmLabel="Cancel order" [danger]="true" (confirmed)="cancel()" />

  @if (form(); as f) {
    <div class="no-print fixed inset-0 z-[60] flex items-center justify-center p-gutter-lg">
      <button type="button" aria-label="Close" class="absolute inset-0 bg-black/50" (click)="form.set(null)"></button>
      <div role="dialog" aria-modal="true" class="relative w-full max-w-md bg-light-surface-container-lowest rounded p-gutter-xl flex flex-col gap-gutter-md shadow-xl">
        <h2 class="font-headline text-headline-md">{{ f === 'verify' ? 'Verify payment' : 'Reject payment' }}</h2>
        @if (f === 'verify') {
          <p class="font-body text-body-md text-light-on-surface-variant">Enter the amount that reached your account. It must match the order total.</p>
          <label class="flex flex-col gap-1">
            <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Amount received (Rs.)</span>
            <input type="number" min="1" [value]="amount()" (input)="amount.set($any($event.target).value)" class="h-11 px-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md tabular-nums">
          </label>
        } @else {
          <p class="font-body text-body-md text-light-on-surface-variant">The customer will need to pay again. Add the reason so your team knows why.</p>
        }
        <label class="flex flex-col gap-1">
          <span class="font-label text-label-sm uppercase text-light-on-surface-variant">{{ f === 'verify' ? 'Note (optional)' : 'Reason' }}</span>
          <textarea rows="3" [value]="note()" (input)="note.set($any($event.target).value)" class="p-gutter-md bg-white border border-light-outline-variant rounded-sm font-body text-body-md"></textarea>
        </label>
        @if (formError()) { <p role="alert" class="font-body text-body-sm text-error">{{ formError() }}</p> }
        <div class="flex justify-end gap-gutter-sm pt-gutter-sm">
          <button type="button" (click)="form.set(null)" class="px-gutter-lg h-11 rounded-sm border border-light-outline-variant font-label text-label-md hover:border-light-primary">Cancel</button>
          <button type="button" [disabled]="busy()" (click)="submitForm()" class="px-gutter-lg h-11 rounded-sm font-label text-label-md disabled:opacity-50"
            [class.bg-error]="f === 'reject'" [class.text-on-error]="f === 'reject'" [class.bg-light-primary]="f === 'verify'" [class.text-light-on-primary]="f === 'verify'">{{ f === 'verify' ? 'Verify' : 'Reject' }}</button>
        </div>
      </div>
    </div>
  }

  @if (proofUrl(); as u) {
    <div class="no-print fixed inset-0 z-[60] flex items-center justify-center p-gutter-lg">
      <button type="button" aria-label="Close" class="absolute inset-0 bg-black/70" (click)="closeProof()"></button>
      <div class="relative w-full max-w-3xl max-h-[90vh] bg-light-surface-container-lowest rounded p-gutter-md flex flex-col gap-gutter-sm">
        <div class="flex justify-end">
          <button type="button" (click)="closeProof()" aria-label="Close proof" class="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-light-surface-container-low">
            <span class="material-symbols-outlined">close</span></button>
        </div>
        <img [src]="u" alt="Payment proof" class="max-h-[78vh] object-contain mx-auto">
      </div>
    </div>
  }
}`,
})
export class AdminOrderDetail {
  api = inject(AdminOrdersApi);
  private browser = isPlatformBrowser(inject(PLATFORM_ID));
  private pm = toSignal(inject(ActivatedRoute).paramMap);
  rs = rs; fdatetime = fdatetime; statusClass = statusClass; payClass = payClass;
  method = METHOD_LABEL; payLabel = PAY_LABEL; flow = ORDER_FLOW;
  couriers = ['TCS', 'Leopards', 'M&P', 'Trax', 'Other'];

  id = computed(() => this.pm()?.get('id') ?? '');
  order = computed(() => { const o = this.api.current(); return o && o.id === this.id() ? o : null; });
  idx = computed(() => { const o = this.order(); return o ? ORDER_FLOW.indexOf(o.status) : -1; });
  next = computed(() => { const i = this.idx(); return i >= 0 && i < ORDER_FLOW.length - 1 ? ORDER_FLOW[i + 1] : null; });
  canCancel = computed(() => ['placed', 'confirmed', 'packed'].includes(this.order()?.status ?? ''));

  courier = signal(''); track = signal(''); notice = signal(''); isError = signal(false); busy = signal(false);
  dlgOpen = signal(false);

  constructor() {
    effect(() => { const id = this.id(); if (this.browser && id) untracked(() => this.api.loadDetail(id)); });
    effect(() => { const o = this.order(); this.courier.set(o?.courier ?? ''); this.track.set(o?.tracking ?? ''); });
  }

  auth = inject(AdminAuthService);
  private san = inject(DomSanitizer);
  canPay = computed(() => this.auth.can('payments.verify'));
  pay = computed(() => { const l = this.order()?.payments ?? []; return l.length ? l[l.length - 1] : null; });
  payAwaiting = computed(() => this.pay()?.status === 'awaiting_verification');
  form = signal<'verify' | 'reject' | null>(null);
  amount = signal(''); note = signal(''); formError = signal('');
  proofUrl = signal<SafeUrl | null>(null);
  private proofRaw = '';

  openVerify() {
    const p = this.pay(); if (!p) return;
    this.amount.set(String(p.amount)); this.note.set(''); this.formError.set(''); this.form.set('verify');
  }
  openReject() { this.note.set(''); this.formError.set(''); this.form.set('reject'); }

  async submitForm() {
    const o = this.order(), p = this.pay(), f = this.form();
    if (!o || !p || !f || this.busy()) return;
    if (f === 'verify') {
      const n = Number(this.amount());
      if (!Number.isInteger(n) || n < 1) { this.formError.set('Enter the amount received in rupees.'); return; }
    }
    if (f === 'reject' && this.note().trim().length < 3) { this.formError.set('Please add a reason (at least 3 characters).'); return; }
    this.busy.set(true);
    const err = f === 'verify'
      ? await this.api.verifyPayment(o.id, p.id, Number(this.amount()), this.note().trim())
      : await this.api.rejectPayment(o.id, p.id, this.note().trim());
    this.busy.set(false);
    if (err) { this.formError.set(err); return; }
    this.form.set(null);
    this.say(null, f === 'verify' ? 'Payment verified.' : 'Payment rejected.');
  }

  async viewProof(paymentId: number, proofId: number) {
    if (this.busy()) return;
    this.busy.set(true);
    const r = await this.api.proofBlobUrl(paymentId, proofId);
    this.busy.set(false);
    if (!r.url) { this.say(r.error ?? 'Could not open the proof.', ''); return; }
    this.closeProof();
    this.proofRaw = r.url;
    this.proofUrl.set(this.san.bypassSecurityTrustUrl(r.url));
  }
  closeProof() {
    if (this.proofRaw) { URL.revokeObjectURL(this.proofRaw); this.proofRaw = ''; }
    this.proofUrl.set(null);
  }
  print() { window.print(); }
  private say(err: string | null, ok: string) { this.isError.set(!!err); this.notice.set(err ?? ok); }

  async advance() {
    const o = this.order(), n = this.next(); if (!o || !n || this.busy()) return;
    this.busy.set(true);
    const err = await this.api.setStatus(o.id, n);
    this.busy.set(false);
    this.say(err, 'Status updated to ' + n + '.');
  }

  async cancel() {
    const o = this.order(); if (!o || this.busy()) return;
    this.busy.set(true);
    const err = await this.api.cancel(o.id, 'Cancelled by staff');
    this.busy.set(false);
    this.say(err, 'Order cancelled. Stock released.');
  }

  async saveTracking() {
    const o = this.order(); if (!o || this.busy()) return;
    if (!this.courier() || !this.track().trim()) { this.say('Choose a courier and enter the tracking number.', ''); return; }
    this.busy.set(true);
    const err = await this.api.saveShipment(o.id, this.courier(), this.track().trim());
    this.busy.set(false);
    this.say(err, 'Tracking saved.');
  }
}