import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminData } from '../../../core/services/admin-data';
import { AdminCustomer } from '../../../core/mock/admin-mock';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { fdate, rs, statusClass } from '../shared/admin-format';

@Component({
  selector: 'app-admin-customers',
  imports: [RouterLink, AdminPageHeader, ConfirmDialog],
  template: `
<app-admin-page-header title="Customers" eyebrow="People" [subtitle]="rows().length + ' of ' + data.customers().length + ' customers'" />

<div class="mb-gutter-lg"><input type="search" placeholder="Search name, phone or email" [value]="q()" (input)="q.set($any($event.target).value)"
  class="w-full max-w-md h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md"></div>

<div class="grid lg:grid-cols-3 gap-gutter-lg">
  <div class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[600px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Customer</th><th class="px-gutter-lg py-gutter-sm">City</th>
        <th class="px-gutter-lg py-gutter-sm text-right">Orders</th><th class="px-gutter-lg py-gutter-sm text-right">Spent</th><th class="px-gutter-lg py-gutter-sm">Status</th></tr></thead>
      <tbody>
        @for (c of rows(); track c.id) {
          <tr (click)="sel.set(c.id)" class="border-t border-light-outline-variant cursor-pointer hover:bg-light-surface-container-low" [class.bg-light-surface-container-low]="sel() === c.id">
            <td class="px-gutter-lg py-gutter-md"><span class="font-label text-label-md block">{{ c.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ c.phone }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ c.city }}</td>
            <td class="px-gutter-lg py-gutter-md text-right tabular-nums">{{ ordersOf(c).length }}</td>
            <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(spent(c)) }}</td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="c.blocked ? 'bg-error/15 text-error' : 'bg-success/20 text-success'">{{ c.blocked ? 'Blocked' : 'Active' }}</span></td>
          </tr>
        } @empty { <tr><td colspan="5" class="px-gutter-lg py-gutter-xl text-center text-light-on-surface-variant">No customers match.</td></tr> }
      </tbody></table></div>
  </div>

  <section class="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg h-fit">
    @if (current(); as c) {
      <h2 class="font-headline text-title-lg">{{ c.name }}</h2>
      <p class="font-body text-body-sm text-light-on-surface-variant">{{ c.email }}<br>{{ c.phone }} &middot; {{ c.city }}<br>Joined {{ fdate(c.joinedAt) }}</p>
      <h3 class="font-label text-label-sm uppercase text-light-on-surface-variant mt-gutter-lg mb-gutter-sm">Orders</h3>
      <div class="flex flex-col gap-gutter-sm">
        @for (o of ordersOf(c); track o.id) {
          <a [routerLink]="['/admin/orders', o.id]" class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-light-outline-variant hover:border-light-primary">
            <span><span class="font-label text-label-md block">{{ o.id }}</span>
              <span class="px-1.5 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span></span>
            <span class="font-label text-label-md tabular-nums">{{ rs(o.total) }}</span>
          </a>
        } @empty { <p class="font-body text-body-sm text-light-on-surface-variant">No orders yet.</p> }
      </div>
      <button type="button" (click)="dlg.set(true)" class="w-full h-11 mt-gutter-lg rounded-sm border font-label text-label-md"
        [class]="c.blocked ? 'border-success text-success' : 'border-error text-error'">{{ c.blocked ? 'Unblock customer' : 'Block customer' }}</button>
    } @else {
      <p class="font-body text-body-sm text-light-on-surface-variant">Select a customer to see their orders.</p>
    }
  </section>
</div>

<app-confirm-dialog [(open)]="dlg" [title]="current()?.blocked ? 'Unblock customer?' : 'Block customer?'"
  [message]="current()?.blocked ? 'They will be able to sign in and order again.' : 'They will not be able to sign in or place new orders. Old orders stay as they are.'"
  [confirmLabel]="current()?.blocked ? 'Unblock' : 'Block'" [danger]="!current()?.blocked" (confirmed)="toggle()" />`,
})
export class AdminCustomers {
  data = inject(AdminData);
  rs = rs; fdate = fdate; statusClass = statusClass;
  q = signal(''); sel = signal(0); dlg = signal(false);

  private digits = (s: string) => s.replace(/\D/g, '');
  ordersOf(c: AdminCustomer) { return this.data.orders().filter(o => this.digits(o.phone) === this.digits(c.phone)); }
  spent(c: AdminCustomer) { return this.ordersOf(c).filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0); }

  rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.data.customers().filter(c => !q || (c.name + ' ' + c.email).toLowerCase().includes(q) || this.digits(c.phone).includes(q.replace(/\D/g, '') || '@@'));
  });
  current = computed(() => this.data.customers().find(c => c.id === this.sel()) ?? null);
  toggle() { const c = this.current(); if (c) this.data.toggleBlock(c.id); }
}