import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from '../../../core/services/catalog';
import { OrderTracker } from '../../../shared/components/order-tracker/order-tracker';

interface Tracked { orderNo: string; status: string; }

@Component({
  selector: 'app-track-order',
  imports: [OrderTracker],
  template: `
<div class="max-w-[560px] mx-auto w-full px-page-margin py-section flex flex-col gap-gutter-lg">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Help</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Track your order</h1></div>
  <form (submit)="find($event, f)" #f class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
    <input name="no" required placeholder="Order number (e.g. HH-2026-0001)" aria-label="Order number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <input name="phone" type="tel" required placeholder="Phone number used on the order" aria-label="Phone number" class="min-h-[48px] px-4 rounded-sm border border-light-outline-variant bg-light-surface focus:outline-none focus:border-light-primary">
    <button type="submit" [disabled]="loading()" class="min-h-[48px] rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg disabled:opacity-60">{{ loading() ? 'Checking...' : 'Track order' }}</button>
  </form>
  @if (result() === null) {
    <p role="alert" class="font-body text-body-md text-error">We could not find an order with these details.</p>
  } @else if (result(); as o) {
    <div class="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
      <span class="font-label text-label-lg">{{ o.orderNo }} &middot; <span class="uppercase">{{ o.status }}</span></span>
      <app-order-tracker [order]="$any(o)" />
    </div>
  }
</div>`,
})
export class TrackOrder {
  private http = inject(HttpClient);
  loading = signal(false);
  result = signal<Tracked | null | undefined>(undefined);

  find(e: Event, f: HTMLFormElement) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    const d = new FormData(f);
    const no = String(d.get('no')).trim().toUpperCase();
    const phone = String(d.get('phone')).trim();
    this.loading.set(true);
    this.http.get<Tracked>(`${API.base}/track-order`, { params: { order_no: no, phone } }).subscribe({
      next: r => { this.result.set(r); this.loading.set(false); },
      error: () => { this.result.set(null); this.loading.set(false); },
    });
  }
}