import { Component, inject, signal } from '@angular/core';
import { OrderService } from '../../../core/services/order';
import { Order } from '../../../core/models/order';

const digits = (s: string) => s.replace(/\D/g, '').slice(-10);
const STEPS = ['placed', 'confirmed', 'shipped', 'delivered'];

@Component({
  selector: 'app-track-order',
  template: `
<div class="max-w-[560px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Help</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Track your order</h1></div>
  <form (submit)="find($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    <input name="no" required placeholder="Order number (e.g. HH-2026-1001)" aria-label="Order number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="phone" type="tel" required placeholder="Phone number used on the order" aria-label="Phone number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <button type="submit" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Track order</button>
  </form>
  @if (result() === null) {
    <p role="alert" class="font-body text-body-md text-error">We could not find an order with these details.</p>
  } @else if (result(); as o) {
    <div class="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
      <span class="font-label text-label-lg">{{ o.orderNo }} &middot; <span class="uppercase">{{ o.status }}</span></span>
      <ol class="grid grid-cols-4 gap-2">
        @for (s of steps; track s; let i = $index) {
          <li class="flex flex-col gap-1"><span class="h-1.5 rounded-full" [class]="i <= idx(o) ? 'bg-light-primary' : 'bg-light-outline-variant'"></span>
            <span class="font-label text-label-sm uppercase">{{ s }}</span></li>
        }
      </ol>
    </div>
  }
</div>`,
})
export class TrackOrder {
  private orders = inject(OrderService);
  steps = STEPS;
  result = signal<Order | null | undefined>(undefined);
  idx(o: Order) { return STEPS.indexOf(o.status); }
  find(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const o = this.orders.get(String(d.get('no')).trim().toUpperCase());
    this.result.set(o && digits(o.phone) === digits(String(d.get('phone'))) ? o : null);
  }
}
