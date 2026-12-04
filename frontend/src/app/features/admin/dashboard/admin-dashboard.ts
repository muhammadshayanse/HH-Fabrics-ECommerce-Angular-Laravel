import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminData } from '../../../core/services/admin-data';
import { AdminPageHeader } from '../shared/page-header';
import { AdminStatCard } from '../shared/stat-card';
import { ALL_STATUSES, PAY_LABEL, fdate, payClass, rs, statusClass } from '../shared/admin-format';

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, AdminPageHeader, AdminStatCard],
  template: `
<app-admin-page-header title="Dashboard" subtitle="Store overview. Sample data until the API is connected." />

<div class="grid grid-cols-2 xl:grid-cols-4 gap-gutter-lg mb-gutter-xl">
  <app-admin-stat-card label="Total orders" [value]="data.orders().length" icon="receipt_long" [hint]="data.openOrders() + ' open'" />
  <app-admin-stat-card label="Sales" [value]="rs(sales())" icon="payments" hint="Excludes cancelled. Not profit." tone="success" />
  <app-admin-stat-card label="Open orders" [value]="data.openOrders()" icon="pending_actions" hint="Placed, confirmed or packed" />
  <app-admin-stat-card label="Payments to verify" [value]="data.pendingPayments()" icon="account_balance"
    [hint]="data.pendingPayments() ? 'Needs staff check' : 'All clear'" [tone]="data.pendingPayments() ? 'warn' : 'neutral'" />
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
          @for (o of recent(); track o.id) {
            <tr class="border-t border-light-outline-variant hover:bg-light-surface-container-low">
              <td class="px-gutter-lg py-gutter-md"><a [routerLink]="['/admin/orders', o.id]" class="font-label text-label-md hover:underline">{{ o.id }}</a>
                <span class="block font-body text-body-sm text-light-on-surface-variant">{{ fdate(o.createdAt) }}</span></td>
              <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ o.customer }}<span class="block text-light-on-surface-variant">{{ o.city }}</span></td>
              <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span></td>
              <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(o.total) }}</td>
            </tr>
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
      @if (toVerify().length === 0) {
        <p class="font-body text-body-sm text-light-on-surface-variant">No payments waiting for verification.</p>
      } @else {
        <div class="flex flex-col gap-gutter-sm">
          @for (o of toVerify(); track o.id) {
            <a [routerLink]="['/admin/orders', o.id]" class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-light-outline-variant hover:border-light-primary">
              <span><span class="font-label text-label-md block">{{ o.id }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ payLabel[o.paymentStatus] }}</span></span>
              <span class="font-label text-label-md tabular-nums">{{ rs(o.total) }}</span>
            </a>
          }
        </div>
      }
    </section>
  </div>
</div>`,
})
export class AdminDashboard {
  data = inject(AdminData);
  rs = rs; fdate = fdate; statusClass = statusClass; payClass = payClass; payLabel = PAY_LABEL;

  sales = computed(() => this.data.orders().filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0));
  recent = computed(() => [...this.data.orders()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5));
  toVerify = computed(() => this.data.orders().filter(o => o.paymentStatus === 'awaiting'));
  byStatus = computed(() => {
    const rows = ALL_STATUSES.map(s => ({ s, n: this.data.orders().filter(o => o.status === s).length }));
    const max = Math.max(1, ...rows.map(r => r.n));
    return rows.map(r => ({ ...r, pct: (r.n / max) * 100 }));
  });
}