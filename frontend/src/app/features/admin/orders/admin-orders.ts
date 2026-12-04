import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminData } from '../../../core/services/admin-data';
import { AdminPageHeader } from '../shared/page-header';
import { ALL_STATUSES, METHOD_LABEL, PAY_LABEL, fdate, payClass, rs, statusClass } from '../shared/admin-format';

const PAGE_SIZE = 6;

@Component({
  selector: 'app-admin-orders',
  imports: [RouterLink, AdminPageHeader],
  template: `
<app-admin-page-header title="Orders" eyebrow="Sales" [subtitle]="filtered().length + ' of ' + data.orders().length + ' orders'" />

<div class="flex flex-wrap gap-gutter-md mb-gutter-lg">
  <input type="search" placeholder="Search order no, customer or phone" [value]="q()" (input)="setQ($any($event.target).value)"
    class="flex-1 min-w-[220px] h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
  <select [value]="status()" (change)="setStatus($any($event.target).value)"
    class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="">All statuses</option>
    @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
  </select>
  <select [value]="pay()" (change)="setPay($any($event.target).value)"
    class="h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md">
    <option value="">All payments</option>
    <option value="awaiting">Awaiting verification</option>
    <option value="verified">Verified</option>
    <option value="cod">Pay on delivery</option>
    <option value="failed">Failed</option>
  </select>
</div>

<div class="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
  <div class="overflow-x-auto admin-scroll">
    <table class="w-full min-w-[820px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Order</th><th class="px-gutter-lg py-gutter-sm">Customer</th>
        <th class="px-gutter-lg py-gutter-sm">Payment</th><th class="px-gutter-lg py-gutter-sm">Status</th>
        <th class="px-gutter-lg py-gutter-sm text-right">Total</th></tr></thead>
      <tbody>
        @for (o of pageRows(); track o.id) {
          <tr class="border-t border-light-outline-variant hover:bg-light-surface-container-low">
            <td class="px-gutter-lg py-gutter-md"><a [routerLink]="['/admin/orders', o.id]" class="font-label text-label-md hover:underline">{{ o.id }}</a>
              <span class="block font-body text-body-sm text-light-on-surface-variant">{{ fdate(o.createdAt) }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ o.customer }}<span class="block text-light-on-surface-variant">{{ o.phone }} &middot; {{ o.city }}</span></td>
            <td class="px-gutter-lg py-gutter-md"><span class="font-body text-body-sm block">{{ method[o.method] }}</span>
              <span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="payClass(o.paymentStatus)">{{ payLabel[o.paymentStatus] }}</span></td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span></td>
            <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(o.total) }}</td>
          </tr>
        } @empty {
          <tr><td colspan="5" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">No orders match these filters.</td></tr>
        }
      </tbody>
    </table>
  </div>
  <div class="flex items-center justify-between gap-gutter-md p-gutter-md border-t border-light-outline-variant">
    <span class="font-body text-body-sm text-light-on-surface-variant">Page {{ pageNo() }} of {{ pages() }}</span>
    <div class="flex gap-gutter-sm">
      <button type="button" [disabled]="pageNo() <= 1" (click)="page.set(pageNo() - 1)" class="px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md disabled:opacity-40">Previous</button>
      <button type="button" [disabled]="pageNo() >= pages()" (click)="page.set(pageNo() + 1)" class="px-gutter-md h-10 rounded-sm border border-light-outline-variant font-label text-label-md disabled:opacity-40">Next</button>
    </div>
  </div>
</div>`,
})
export class AdminOrders {
  data = inject(AdminData);
  rs = rs; fdate = fdate; statusClass = statusClass; payClass = payClass; method = METHOD_LABEL; payLabel = PAY_LABEL;
  statuses = ALL_STATUSES;

  q = signal(''); status = signal(''); pay = signal(''); page = signal(1);

  filtered = computed(() => {
    const q = this.q().trim().toLowerCase();
    return [...this.data.orders()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter(o => (!this.status() || o.status === this.status()) && (!this.pay() || o.paymentStatus === this.pay()))
      .filter(o => !q || o.id.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q) || o.phone.replace(/\D/g, '').includes(q.replace(/\D/g, '') || '@@'));
  });
  pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  pageNo = computed(() => Math.min(this.page(), this.pages()));
  pageRows = computed(() => this.filtered().slice((this.pageNo() - 1) * PAGE_SIZE, this.pageNo() * PAGE_SIZE));

  setQ(v: string) { this.q.set(v); this.page.set(1); }
  setStatus(v: string) { this.status.set(v); this.page.set(1); }
  setPay(v: string) { this.pay.set(v); this.page.set(1); }
}