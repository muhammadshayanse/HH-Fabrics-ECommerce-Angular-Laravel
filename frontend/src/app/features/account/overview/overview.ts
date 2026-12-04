import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AddressService } from '../../../core/services/address';
import { AuthService } from '../../../core/services/auth';
import { OrderService } from '../../../core/services/order';
import { WishlistService } from '../../../core/services/wishlist';

@Component({
  selector: 'app-overview',
  imports: [RouterLink],
  template: `
<div class="flex flex-col gap-gutter-xl">
  <div>
    <span class="font-label text-label-sm uppercase text-light-secondary block">Customer Account</span>
    <h1 class="font-headline text-headline-lg-mobile lg:text-headline-lg">Welcome, {{ auth.user()?.name }}</h1>
  </div>
  <div class="grid sm:grid-cols-3 gap-gutter-lg">
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1">
      <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Total Orders</span>
      <span class="font-headline text-headline-md tabular-nums">{{ orders.mine().length }}</span>
      <a routerLink="/account/orders" class="font-label text-label-md text-light-secondary underline underline-offset-4">View all orders</a></div>
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1">
      <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Saved Addresses</span>
      <span class="font-headline text-headline-md tabular-nums">{{ addr.list().length }}</span>
      <a routerLink="/account/addresses" class="font-label text-label-md text-light-secondary underline underline-offset-4">Manage addresses</a></div>
    <div class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-1">
      <span class="font-label text-label-sm uppercase text-light-on-surface-variant">Wishlist Items</span>
      <span class="font-headline text-headline-md tabular-nums">{{ wl.slugs().length }}</span>
      <a routerLink="/account/wishlist" class="font-label text-label-md text-light-secondary underline underline-offset-4">Open wishlist</a></div>
  </div>
  <section class="bg-light-surface-container-low border border-light-outline-variant rounded p-gutter-xl flex flex-col items-start gap-gutter-md">
    <span class="font-label text-label-sm uppercase text-light-secondary">Most Recent Order</span>
    @if (orders.mine()[0]; as o) {
      <p class="font-body text-body-md">{{ o.orderNo }} &middot; {{ o.status }} &middot; Rs. {{ o.total.toLocaleString('en-US') }}</p>
      <a [routerLink]="['/account/orders', o.orderNo]" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">View order</a>
    } @else {
      <p class="font-body text-body-md text-light-on-surface-variant">You have not placed an order yet.</p>
      <a routerLink="/shop" class="inline-flex items-center justify-center min-h-[48px] px-8 rounded-sm bg-light-primary text-light-on-primary font-label text-label-lg">Shop fabrics</a>
    }
  </section>
</div>`,
})
export class Overview {
  auth = inject(AuthService);
  addr = inject(AddressService);
  orders = inject(OrderService);
  wl = inject(WishlistService);
}
