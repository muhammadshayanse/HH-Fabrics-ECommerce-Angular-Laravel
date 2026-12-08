import { Component, computed, input } from '@angular/core';
import { Order } from '../../../core/models/order';

type Ext = Order & {
  rawStatus?: string;
  eta?: { from: string; to: string; late: boolean } | null;
  shipment?: { courier?: string | null; trackingNumber?: string | null; trackingUrl?: string | null } | null;
};

const STEPS = [
  { t: 'Order placed', d: 'We have received your order.' },
  { t: 'Confirmed', d: 'Your order is confirmed and being prepared.' },
  { t: 'Packed', d: 'Your fabric is checked and packed.' },
  { t: 'Shipped', d: 'Handed over to the courier.' },
  { t: 'Out for delivery', d: 'The courier is on the way to you.' },
  { t: 'Delivered', d: 'Delivered. Enjoy your fabric.' },
];
const RAW: Record<string, number> = { pending: 0, confirmed: 1, processing: 1, packed: 2, shipped: 3, out_for_delivery: 4, delivered: 5, completed: 5, returned: 5 };
const FRONT: Record<string, number> = { placed: 0, confirmed: 1, shipped: 3, delivered: 5 };

@Component({
  selector: 'app-order-tracker',
  template: `
<section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md" aria-label="Order tracking">
  @if (cancelled()) {
    <h2 class="font-headline text-title-lg">Order cancelled</h2>
    <p class="font-body text-body-md text-light-on-surface-variant">This order was cancelled. If you paid in advance, we will contact you about the refund.</p>
  } @else {
    <div class="flex flex-col gap-1">
      <h2 class="font-headline text-title-lg">{{ headline() }}</h2>
      @if (sub()) { <p class="font-body text-body-md text-light-on-surface-variant">{{ sub() }}</p> }
    </div>
    <ol class="flex flex-col">
      @for (s of steps; track s.t; let i = $index; let last = $last) {
        <li class="flex gap-gutter-md">
          <div class="flex flex-col items-center">
            <span class="w-7 h-7 shrink-0 rounded-full border flex items-center justify-center font-label text-label-sm"
              [class]="i < idx() ? 'bg-light-primary border-light-primary text-light-on-primary' : i === idx() ? 'bg-taupe-gold border-taupe-gold text-espresso-brown' : 'border-light-outline-variant text-light-on-surface-variant'">
              @if (i < idx()) { <span class="material-symbols-outlined text-[16px]">check</span> } @else { {{ i + 1 }} }
            </span>
            @if (!last) { <span class="w-px flex-1 min-h-6" [class]="i < idx() ? 'bg-light-primary' : 'bg-light-outline-variant'"></span> }
          </div>
          <div class="pb-gutter-md">
            <p class="font-label text-label-lg" [class]="i > idx() ? 'text-light-on-surface-variant' : ''">{{ s.t }}</p>
            @if (i === idx()) { <p class="font-body text-body-sm text-light-on-surface-variant">{{ s.d }}</p> }
          </div>
        </li>
      }
    </ol>
    @if (o().shipment; as sh) {
      @if (sh.courier || sh.trackingNumber) {
        <div class="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-1 font-body text-body-md">
          @if (sh.courier) { <span>Courier: <strong>{{ sh.courier }}</strong></span> }
          @if (sh.trackingNumber) { <span class="break-all">Tracking no: <strong>{{ sh.trackingNumber }}</strong></span> }
          @if (sh.trackingUrl) { <a [href]="sh.trackingUrl" target="_blank" rel="noopener" class="min-h-[44px] inline-flex items-center w-fit font-label text-label-md text-light-secondary underline underline-offset-4">Track on courier site</a> }
        </div>
      }
    }
  }
</section>`,
})
export class OrderTracker {
  order = input.required<Order>();
  steps = STEPS;
  o = computed(() => this.order() as Ext);
  cancelled = computed(() => this.o().status === 'cancelled' || this.o().rawStatus === 'cancelled');
  idx = computed(() => {
    const x = this.o();
    return x.rawStatus && x.rawStatus in RAW ? RAW[x.rawStatus] : (FRONT[x.status] ?? 0);
  });
  private day(s: string) { return new Date(s + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  headline = computed(() => {
    const i = this.idx();
    if (i >= 5) return 'Delivered';
    if (i === 4) return 'Out for delivery';
    if (i === 3) return 'Your order is on its way';
    if (i >= 1) return 'We are preparing your order';
    return 'Order received';
  });
  sub = computed(() => {
    const i = this.idx(); const e = this.o().eta;
    if (i >= 5) return '';
    if (i === 4) return 'It should reach you very soon. Please keep your phone nearby.';
    if (!e) return '';
    if (e.late) return 'This is taking a little longer than usual. We will contact you on WhatsApp.';
    return e.from === e.to ? 'Expected on ' + this.day(e.from) : 'Expected between ' + this.day(e.from) + ' and ' + this.day(e.to);
  });
}