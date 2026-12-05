import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { ReviewService } from '../../../core/services/review';
import { ToastService } from '../../../core/services/toast';

const STEPS = ['placed', 'confirmed', 'shipped', 'delivered'];
const PAY: Record<string, string> = { cod: 'Cash on Delivery', ibft: 'Bank Transfer (IBFT)', easypaisa: 'Easypaisa', jazzcash: 'JazzCash' };

@Component({
  selector: 'app-order-detail',
  imports: [RouterLink],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <a routerLink="/account/orders" class="font-label text-label-md text-light-secondary underline underline-offset-4 w-fit">&larr; All orders</a>
  @if (order(); as o) {
    <div class="flex flex-wrap items-end justify-between gap-gutter-md">
      <div><span class="font-label text-label-sm uppercase text-light-secondary block">Order</span>
        <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">{{ o.orderNo }}</h1>
        <span class="font-body text-body-sm text-light-on-surface-variant">Placed {{ date(o.createdAt) }}</span></div>
      <span class="px-3 py-1 rounded-sm bg-light-secondary-container font-label text-label-md uppercase">{{ o.status }}</span>
    </div>

    @if (o.status !== 'cancelled') {
      <ol class="grid grid-cols-4 gap-2" aria-label="Order progress">
        @for (s of steps; track s; let i = $index) {
          <li class="flex flex-col gap-1">
            <span class="h-1.5 rounded-full" [class]="i <= stepIndex() ? 'bg-light-primary' : 'bg-light-outline-variant'"></span>
            <span class="font-label text-label-sm uppercase" [class]="i <= stepIndex() ? 'text-light-on-surface' : 'text-light-on-surface-variant'">{{ s }}</span>
          </li>
        }
      </ol>
    }

    <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
      <h2 class="font-headline text-title-lg">Items</h2>
      @for (l of o.lines; track l.variantId + l.length) {
        <div class="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-md last:border-0 last:pb-0">
          <div class="flex items-center justify-between gap-gutter-md">
            <div class="flex flex-col">
              <a [routerLink]="['/product', l.productSlug]" class="font-label text-label-lg">{{ l.name }}</a>
              <span class="font-body text-body-sm text-light-on-surface-variant">{{ l.color }} &middot; {{ l.length === 'double' ? 'Double suit (9 m)' : 'Single suit (4.5 m)' }} &times; {{ l.qty }}</span>
            </div>
            <span class="font-label text-label-lg tabular-nums">Rs. {{ fmt(l.price * l.qty) }}</span>
          </div>
          @if (o.status === 'delivered') {
            @if (reviews.has(o.orderNo, l.productSlug)) {
              <span class="font-body text-body-sm text-light-on-surface-variant">Thank you, your review was saved.</span>
            } @else if (reviewing() === l.productSlug) {
              <form (submit)="saveReview($event, rf, o.orderNo, l.productSlug)" #rf class="flex flex-col gap-gutter-sm">
                <div class="flex gap-1" role="radiogroup" aria-label="Rating">
                  @for (n of [1,2,3,4,5]; track n) {
                    <button type="button" (click)="rating.set(n)" [attr.aria-label]="n + ' star'" class="w-11 h-11 rounded-sm border border-light-outline-variant font-label"
                      [class]="n <= rating() ? 'bg-light-primary text-light-on-primary' : ''">{{ n }}</button>
                  }
                </div>
                <textarea name="text" rows="3" required placeholder="Tell us about the fabric" class="px-4 py-3 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></textarea>
                <div class="flex gap-gutter-md">
                  <button type="submit" class="min-h-[44px] px-6 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Submit review</button>
                  <button type="button" (click)="reviewing.set('')" class="min-h-[44px] px-6 rounded-sm border border-light-outline font-label text-label-lg">Cancel</button>
                </div>
              </form>
            } @else {
              <button type="button" (click)="router.navigate(['/account/review', o.orderNo, l.productSlug])" class="min-h-[44px] w-fit font-label text-label-md text-light-secondary underline underline-offset-4">Write a review</button>
            }
          }
        </div>
      }
      <div class="flex flex-col gap-1 pt-gutter-sm font-body text-body-md">
        <div class="flex justify-between"><span>Subtotal</span><span class="tabular-nums">Rs. {{ fmt(o.subtotal) }}</span></div>
        <div class="flex justify-between"><span>Delivery</span><span class="tabular-nums">{{ o.deliveryFee ? 'Rs. ' + fmt(o.deliveryFee) : 'Free' }}</span></div>
        <div class="flex justify-between font-label text-label-lg"><span>Total</span><span class="tabular-nums">Rs. {{ fmt(o.total) }}</span></div>
      </div>
    </section>

    <section class="grid sm:grid-cols-2 gap-gutter-lg">
      <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1">
        <h2 class="font-headline text-title-lg">Delivery address</h2>
        <span class="font-label text-label-lg">{{ o.customerName }}</span>
        <span class="font-body text-body-md text-light-on-surface-variant">{{ o.address }}, {{ o.city }}</span>
        <span class="font-body text-body-md text-light-on-surface-variant tabular-nums">{{ o.phone }}</span>
      </div>
      <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1">
        <h2 class="font-headline text-title-lg">Payment</h2>
        <span class="font-body text-body-md text-light-on-surface-variant">{{ pay(o.payment) }}</span>
        <span class="font-body text-body-md text-light-on-surface-variant">{{ o.delivery === 'express' ? 'Express' : 'Standard' }} delivery</span>
      </div>
    </section>

    <section class="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
      <h2 class="font-headline text-title-lg">Exchange or return</h2>
      @if (o.returnRequest; as r) {
        <p class="font-body text-body-md">Request sent on {{ date(r.createdAt) }} ({{ r.type }}: {{ r.reason }}). We will contact you on WhatsApp.</p>
      } @else if (o.status === 'delivered') {
        @if (returning()) {
          <form (submit)="saveReturn($event, f, o.orderNo)" #f class="flex flex-col gap-gutter-md">
            <select name="type" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface">
              <option value="exchange">Exchange</option><option value="return">Return</option></select>
            <select name="reason" required class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface">
              <option value="">Select a reason</option><option>Colour looks different</option><option>Wrong item received</option><option>Fabric issue</option><option>Other</option></select>
            <textarea name="note" rows="3" placeholder="Anything else we should know?" class="px-4 py-3 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary"></textarea>
            <div class="flex gap-gutter-md">
              <button type="submit" class="min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Send request</button>
              <button type="button" (click)="returning.set(false)" class="min-h-[48px] px-8 rounded-sm border border-light-outline font-label text-label-lg">Cancel</button>
            </div>
          </form>
        } @else {
          <p class="font-body text-body-sm text-light-on-surface-variant">Exchange is possible within 7 days of delivery, for uncut fabric only.</p>
          <button type="button" (click)="router.navigate(['/account/return', o.orderNo])" class="min-h-[48px] w-fit px-8 rounded-sm border border-light-primary text-light-primary font-label text-label-lg">Request exchange or return</button>
        }
      } @else {
        <p class="font-body text-body-sm text-light-on-surface-variant">Exchange is possible within 7 days of delivery, for uncut fabric only. This option appears once your order is delivered.</p>
      }
      @if (demo) {
        <button type="button" (click)="markDelivered(o.orderNo)" class="min-h-[44px] w-fit font-label text-label-sm text-light-on-surface-variant underline">[demo] Mark as delivered</button>
      }
    </section>
  } @else if (browser) {
    <p class="font-body text-body-md">We could not find this order.</p>
  }
</div>`,
})
export class OrderDetail {
  private orders = inject(OrderService);
  router = inject(Router);
  private toast = inject(ToastService);
  reviews = inject(ReviewService);
  browser = isPlatformBrowser(inject(PLATFORM_ID));
  // Test ke liye browser console mein: localStorage.setItem('hh_demo','1')
  demo = this.browser && localStorage.getItem('hh_demo') === '1';
  no = inject(ActivatedRoute).snapshot.paramMap.get('no') ?? '';
  steps = STEPS;
  order = computed(() => this.orders.orders().find(o => o.orderNo === this.no) ?? null);
  stepIndex = computed(() => STEPS.indexOf(this.order()?.status ?? 'placed'));
  reviewing = signal('');
  rating = signal(5);
  returning = signal(false);

  fmt(n: number) { return Number(n).toLocaleString('en-US'); }
  date(s: string) { return new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  pay(k: string) { return PAY[k] ?? k; }
  startReview(slug: string) { this.rating.set(5); this.reviewing.set(slug); }
  async saveReview(e: Event, f: HTMLFormElement, no: string, slug: string) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const err = await this.reviews.add(no, slug, this.rating(), String(new FormData(f).get('text')).trim());
    if (err) { this.toast.error(err); return; }
    this.reviewing.set('');
    this.toast.success('Thank you for your review.');
  }
  async saveReturn(e: Event, f: HTMLFormElement, no: string) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const err = await this.orders.requestReturn(no, { type: d.get('type') as 'exchange' | 'return', reason: String(d.get('reason')), note: String(d.get('note') ?? '') });
    if (err) { this.toast.error(err); return; }
    this.returning.set(false);
    this.toast.success('Request sent. We will contact you shortly.');
  }
  markDelivered(no: string) { this.orders.patch(no, { status: 'delivered', deliveredAt: new Date().toISOString() }); }
}
