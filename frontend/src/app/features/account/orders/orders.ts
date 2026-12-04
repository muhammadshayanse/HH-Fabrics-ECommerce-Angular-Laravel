import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../core/services/order';
import { EmptyState } from '../../../shared/components/empty-state/empty-state';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, EmptyState],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div><span class="font-label text-label-sm uppercase text-light-secondary block">Customer Account</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">My Orders</h1></div>
  @if (svc.mine().length === 0) {
    <app-empty-state icon="package_2" title="No orders yet" message="When you place an order it will show up here." actionLabel="Shop fabrics" actionLink="/shop" />
  } @else {
    <div class="flex flex-col gap-gutter-lg">
      @for (o of svc.mine(); track o.orderNo) {
        <a [routerLink]="['/account/orders', o.orderNo]" class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md hover:border-light-primary">
          <div class="flex flex-col gap-1">
            <span class="font-label text-label-lg">{{ o.orderNo }}</span>
            <span class="font-body text-body-sm text-light-on-surface-variant">{{ date(o.createdAt) }} &middot; {{ count(o) }} item(s)</span>
          </div>
          <span class="px-2 py-0.5 rounded-sm bg-light-secondary-container font-label text-label-sm uppercase">{{ o.status }}</span>
          <span class="font-label text-label-lg tabular-nums">Rs. {{ fmt(o.total) }}</span>
        </a>
      }
    </div>
  }
</div>`,
})
export class Orders {
  svc = inject(OrderService);
  fmt(n: number) { return Number(n).toLocaleString('en-US'); }
  date(s: string) { return new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  count(o: { lines: { qty: number }[] }) { return o.lines.reduce((s, l) => s + l.qty, 0); }
}
