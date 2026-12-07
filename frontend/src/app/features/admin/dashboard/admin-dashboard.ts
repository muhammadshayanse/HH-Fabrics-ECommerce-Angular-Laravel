import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminInsightsApi } from '../../../core/services/admin-insights';
import { AdminPageHeader } from '../shared/page-header';
import { AdminStatCard } from '../shared/stat-card';
import { fdate, rs, statusClass } from '../shared/admin-format';

const METHOD_LABEL: Record<string, string> = {
  cod: 'Cash on Delivery', ibft: 'Bank Transfer (IBFT)', easypaisa: 'Easypaisa', jazzcash: 'JazzCash',
};

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, AdminPageHeader, AdminStatCard],
  template: `
<app-admin-page-header title="Dashboard" subtitle="Store overview from your live orders." />

@if (api.error()) {
  <div role="alert" class="mb-gutter-lg rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md flex items-center justify-between gap-gutter-md">
    <span>{{ api.error() }}</span>
    <button type="button" (click)="api.loadDashboard()" class="px-gutter-md h-9 rounded-sm border border-error font-label text-label-md">Retry</button>
  </div>
}

@if (d(); as x) {
  <div class="grid grid-cols-2 xl:grid-cols-4 gap-gutter-lg mb-gutter-xl" [class.opacity-60]="api.loading()">
    <app-admin-stat-card label="Total orders" [value]="x.totalOrders" icon="receipt_long" [hint]="x.openOrders + ' open'" />
    <app-admin-stat-card label="Sales" [value]="rs(x.sales)" icon="payments" hint="Excludes cancelled. Not profit." tone="success" />
    <app-admin-stat-card label="Open orders" [value]="x.openOrders" icon="pending_actions" hint="Placed, confirmed or packed" />
    <app-admin-stat-card label="Payments to verify" [value]="x.paymentsToVerify" icon="account_balance"
      [hint]="x.paymentsToVerify ? 'Needs staff check' : 'All clear'" [tone]="x.paymentsToVerify ? 'warn' : 'neutral'" />
  </div>

  <div class="grid lg:grid-cols-3 gap-gutter-lg">
    <section class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded">
      <div class="flex items-center justify-between p-gutter-lg border-b border-light-outline-variant">
        <h2 class="font-headline text-title-lg">Recent orders</h2>
        <a routerLink="/admin/orders" class="font-label text-label-md text-light-secondary hover:underline">View all</a>
      </div>
      <div class="overflow-x-auto admin-scroll">
        <table class="w-full min-w-[560px] text-left">
          <thead><tr class="font-label text-label-sm uppercase text-light-on-surface-variant">
            <th class="px-gutter-lg py-gutter-sm">Order</th><th class="px-gutter-lg py-gutter-sm">Customer</th>
            <th class="px-gutter-lg py-gutter-sm">Status</th><th class="px-gutter-lg py-gutter-sm text-right">Total</th></tr></thead>
          <tbody>
            @for (o of x.recentOrders; track o.id) {
              <tr class="border-t border-light-outline-variant hover:bg-light-surface-container-low">
                <td class="px-gutter-lg py-gutter-md"><a [routerLink]="['/admin/orders', o.id]" class="font-label text-label-md hover:underline">{{ o.id }}</a>
                  <span class="block font-body text-body-sm text-light-on-surface-variant">{{ fdate(o.createdAt) }}</span></td>
                <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ o.customer }}<span class="block text-light-on-surface-variant">{{ o.city }}</span></td>
                <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span></td>
                <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(o.total) }}</td>
              </tr>
            } @empty {
              <tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center text-light-on-surface-variant">No orders yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <div class="flex flex-col gap-gutter-lg">
      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-md">Orders by status</h2>
        <div class="flex flex-col gap-gutter-sm">
          @for (b of byStatus(); track b.s) {
            <div>
              <div class="flex justify-between font-label text-label-sm mb-1"><span class="uppercase">{{ b.s }}</span><span class="tabular-nums">{{ b.n }}</span></div>
              <div class="h-2 rounded-full bg-light-surface-container-low overflow-hidden"><div class="h-full bg-taupe-gold rounded-full" [style.width.%]="b.pct"></div></div>
            </div>
          }
        </div>
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-md">Needs attention</h2>
        @if (attention().length === 0) {
          <p class="font-body text-body-sm text-light-on-surface-variant">No payments waiting for verification.</p>
        } @else {
          <div class="flex flex-col gap-gutter-sm">
            @for (o of attention(); track o.orderNo) {
              <a [routerLink]="['/admin/orders', o.orderNo]" class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-light-outline-variant hover:border-light-primary">
                <span><span class="font-label text-label-md block">{{ o.orderNo }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ methodLabel[o.method] ?? o.method }} &middot; awaiting check</span></span>
                <span class="font-label text-label-md tabular-nums">{{ rs(o.total) }}</span>
              </a>
            }
          </div>
        }
      </section>

      <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg">
        <h2 class="font-headline text-title-lg mb-gutter-md">Waiting for you</h2>
        <div class="flex flex-col gap-gutter-sm">
          @for (w of waiting(); track w.label) {
            <a [routerLink]="w.link" class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-light-outline-variant hover:border-light-primary">
              <span class="font-label text-label-md">{{ w.label }}</span>
              <span class="px-2 py-0.5 rounded-full font-label text-label-sm tabular-nums" [class]="w.n ? 'bg-taupe-gold/40 text-light-on-surface' : 'bg-light-surface-container-low text-light-on-surface-variant'">{{ w.n }}</span>
            </a>
          }
        </div>
      </section>
    </div>
  </div>
} @else if (api.loading()) {
  <p class="font-body text-body-md text-light-on-surface-variant">Loading dashboard...</p>
}`,
})
export class AdminDashboard {
  api = inject(AdminInsightsApi);
  rs = rs; fdate = fdate; statusClass = statusClass; methodLabel = METHOD_LABEL;
  d = this.api.dashboard;

  attention = computed(() => (this.d()?.needsAttention ?? []).filter(o => !!o.orderNo));
  byStatus = computed(() => {
    const rows = this.d()?.byStatus ?? [];
    const max = Math.max(1, ...rows.map(r => r.count));
    return rows.map(r => ({ s: r.status, n: r.count, pct: (r.count / max) * 100 }));
  });
  waiting = computed(() => {
    const b = this.d()?.badges;
    return [
      { label: 'Return requests', link: '/admin/returns', n: b?.returns ?? 0 },
      { label: 'Reviews to moderate', link: '/admin/reviews', n: b?.reviews ?? 0 },
      { label: 'Contact and swatch messages', link: '/admin/messages', n: b?.messages ?? 0 },
      { label: 'Wholesale inquiries', link: '/admin/wholesale', n: b?.leads ?? 0 },
    ];
  });

  constructor() { this.api.loadDashboard(); }
}