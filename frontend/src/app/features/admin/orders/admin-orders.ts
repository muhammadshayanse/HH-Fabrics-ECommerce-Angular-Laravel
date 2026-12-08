import { Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AdminOrdersApi } from '../../../core/services/admin-orders';
import { AdminPageHeader } from '../shared/page-header';
import { ALL_STATUSES, METHOD_LABEL, PAY_LABEL, fdate, payClass, rs, statusClass } from '../shared/admin-format';

@Component({
  selector: 'app-admin-orders',
  imports: [RouterLink, AdminPageHeader],
  template: `
<app-admin-page-header title="Orders" eyebrow="Sales" [subtitle]="api.total() + ' orders'" />

<div class="flex flex-wrap gap-gutter-md mb-gutter-lg">
  <input type="search" placeholder="Search order no, customer or phone" [value]="q()" (input)="setQ($any($event.target).value)"
    class="flex-1 min-w-[220px] h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
  <select [value]="status()" (change)="setStatus($any($event.target).value)"
    class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="">All statuses</option>
    @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
  </select>
  <select [value]="pay()" (change)="pay.set($any($event.target).value)"
    class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="">All payments</option>
    <option value="awaiting">Awaiting verification</option>
    <option value="verified">Verified</option>
    <option value="cod">Pay on delivery</option>
    <option value="failed">Failed</option>
  </select>
</div>

@if (api.error()) {
  <div role="alert" class="mb-gutter-lg rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md">{{ api.error() }}</div>
}

<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
  <div class="overflow-x-auto admin-scroll">
    <table class="w-full min-w-[820px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Order</th><th class="px-gutter-lg py-gutter-sm">Customer</th>
        <th class="px-gutter-lg py-gutter-sm">Payment</th><th class="px-gutter-lg py-gutter-sm">Status</th>
        <th class="px-gutter-lg py-gutter-sm text-right">Total</th></tr></thead>
      <tbody>
        @for (o of rows(); track o.id) {
          <tr (click)="open(o.id)" (keydown.enter)="open(o.id)" tabindex="0" class="border-t border-light-outline-variant cursor-pointer hover:bg-light-surface-container-low focus:outline-none focus-visible:bg-light-surface-container-low">
            <td class="px-gutter-lg py-gutter-md"><a [routerLink]="['/admin/orders', o.id]" (click)="$event.stopPropagation()" class="font-label text-label-md">{{ o.id }}</a>
              <span class="block font-body text-body-sm text-light-on-surface-variant">{{ fdate(o.createdAt) }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ o.customer }}<span class="block text-light-on-surface-variant">{{ o.phone }} &middot; {{ o.city }}</span></td>
            <td class="px-gutter-lg py-gutter-md"><span class="font-body text-body-sm block">{{ method[o.method] }}</span>
              <span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="payClass(o.paymentStatus)">{{ payLabel[o.paymentStatus] }}</span></td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span></td>
            <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(o.total) }}</td>
          </tr>
        } @empty {
          <tr><td colspan="5" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
            @if (api.loading()) { Loading orders... } @else { No orders match these filters. }</td></tr>
        }
      </tbody>
    </table>
  </div>
  <div class="flex items-center justify-between gap-gutter-md p-gutter-md border-t border-light-outline-variant">
    <span class="font-body text-body-sm text-light-on-surface-variant">Page {{ page() }} of {{ pages() }}</span>
    <div class="flex gap-gutter-sm">
      <button type="button" [disabled]="page() <= 1" (click)="go(page() - 1)" class="px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md disabled:opacity-40">Previous</button>
      <button type="button" [disabled]="page() >= pages()" (click)="go(page() + 1)" class="px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md disabled:opacity-40">Next</button>
    </div>
  </div>
</div>`,
})
export class AdminOrders {
  api = inject(AdminOrdersApi);
  private router = inject(Router);
  open(id: string) { this.router.navigate(['/admin/orders', id]); }
  rs = rs; fdate = fdate; statusClass = statusClass; payClass = payClass; method = METHOD_LABEL; payLabel = PAY_LABEL;
  statuses = ALL_STATUSES;
  q = signal(''); status = signal(''); pay = signal(''); page = signal(1);
  private timer: ReturnType<typeof setTimeout> | undefined;

  // Payment filter sirf is page ki rows par lagta hai (server par abhi sirf search + status)
  rows = computed(() => this.api.list().filter(o => !this.pay() || o.paymentStatus === this.pay()));
  pages = computed(() => Math.max(1, this.api.lastPage()));

  constructor() {
    if (isPlatformBrowser(inject(PLATFORM_ID))) this.reload();
  }

  reload() { this.api.loadList({ search: this.q(), status: this.status(), page: this.page() }); }
  setQ(v: string) {
    this.q.set(v); this.page.set(1);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.reload(), 300);
  }
  setStatus(v: string) { this.status.set(v); this.page.set(1); this.reload(); }
  go(n: number) { this.page.set(n); this.reload(); }
}