import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AdminInsightsApi } from '../../../core/services/admin-insights';
import { AdminAuthService } from '../../../core/services/admin-auth';
import { AdminPageHeader } from '../shared/page-header';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { fdate, rs, statusClass } from '../shared/admin-format';

@Component({
  selector: 'app-admin-customers',
  imports: [RouterLink, AdminPageHeader, ConfirmDialog],
  template: `
<app-admin-page-header title="Customers" eyebrow="People" [subtitle]="subtitle()" />

<div class="mb-gutter-lg"><input type="search" placeholder="Search name, phone or email" [value]="q()" (input)="onSearch($any($event.target).value)"
  class="w-full max-w-md h-11 px-gutter-md bg-light-surface-container-lowest border border-light-outline-variant rounded-sm font-body text-body-md"></div>

@if (api.error()) {
  <div role="alert" class="mb-gutter-lg rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md">{{ api.error() }}</div>
}
@if (notice()) {
  <div role="alert" class="mb-gutter-lg rounded-sm border border-error/40 bg-error/10 text-error font-body text-body-sm p-gutter-md">{{ notice() }}</div>
}

<div class="grid lg:grid-cols-3 gap-gutter-lg">
  <div class="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
    <div class="overflow-x-auto admin-scroll"><table class="w-full min-w-[600px] text-left">
      <thead><tr class="bg-light-surface-container-low font-label text-label-sm uppercase text-light-on-surface-variant">
        <th class="px-gutter-lg py-gutter-sm">Customer</th><th class="px-gutter-lg py-gutter-sm">City</th>
        <th class="px-gutter-lg py-gutter-sm text-right">Orders</th><th class="px-gutter-lg py-gutter-sm text-right">Spent</th><th class="px-gutter-lg py-gutter-sm">Status</th></tr></thead>
      <tbody>
        @for (c of api.customers(); track c.id) {
          <tr (click)="select(c.id)" (keydown.enter)="select(c.id)" tabindex="0" class="border-t border-light-outline-variant cursor-pointer hover:bg-light-surface-container-low" [class.bg-light-surface-container-low]="sel() === c.id">
            <td class="px-gutter-lg py-gutter-md"><span class="font-label text-label-md block">{{ c.name }}</span><span class="font-body text-body-sm text-light-on-surface-variant">{{ c.phone }}</span></td>
            <td class="px-gutter-lg py-gutter-md font-body text-body-sm">{{ c.city }}</td>
            <td class="px-gutter-lg py-gutter-md text-right tabular-nums">{{ c.orders }}</td>
            <td class="px-gutter-lg py-gutter-md text-right font-label text-label-md tabular-nums">{{ rs(c.spent) }}</td>
            <td class="px-gutter-lg py-gutter-md"><span class="px-2 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="c.blocked ? 'bg-error/15 text-error' : 'bg-success/20 text-success'">{{ c.blocked ? 'Blocked' : 'Active' }}</span></td>
          </tr>
        } @empty {
          <tr><td colspan="5" class="px-gutter-lg py-gutter-xl text-center text-light-on-surface-variant">{{ api.loading() ? 'Loading customers...' : 'No customers match.' }}</td></tr>
        }
      </tbody></table></div>

    @if (api.lastPage() > 1) {
      <div class="flex items-center justify-between gap-gutter-md p-gutter-md border-t border-light-outline-variant">
        <button type="button" (click)="go(-1)" [disabled]="page() <= 1" class="px-gutter-md h-9 rounded-sm border border-light-outline-variant font-label text-label-md disabled:opacity-40">Previous</button>
        <span class="font-label text-label-sm text-light-on-surface-variant">Page {{ page() }} of {{ api.lastPage() }}</span>
        <button type="button" (click)="go(1)" [disabled]="page() >= api.lastPage()" class="px-gutter-md h-9 rounded-sm border border-light-outline-variant font-label text-label-md disabled:opacity-40">Next</button>
      </div>
    }
  </div>

  <section id="cust-detail" class="scroll-mt-20 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg h-fit">
    @if (current(); as c) {
      <h2 class="font-headline text-title-lg">{{ c.name }}</h2>
      <p class="font-body text-body-sm text-light-on-surface-variant">{{ c.email || 'No email' }}<br>{{ c.phone }} &middot; {{ c.city || 'City not set' }}<br>Joined {{ c.joinedAt ? fdate(c.joinedAt) : '-' }}</p>
      <h3 class="font-label text-label-sm uppercase text-light-on-surface-variant mt-gutter-lg mb-gutter-sm">Orders</h3>
      <div class="flex flex-col gap-gutter-sm">
        @for (o of c.orderList; track o.id) {
          <a [routerLink]="['/admin/orders', o.id]" class="flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-sm border border-light-outline-variant hover:border-light-primary">
            <span><span class="font-label text-label-md block">{{ o.id }}</span>
              <span class="px-1.5 py-0.5 rounded-sm font-label text-label-sm uppercase" [class]="statusClass(o.status)">{{ o.status }}</span></span>
            <span class="font-label text-label-md tabular-nums">{{ rs(o.total) }}</span>
          </a>
        } @empty { <p class="font-body text-body-sm text-light-on-surface-variant">No orders yet.</p> }
      </div>
      @if (canManage()) {
        <button type="button" (click)="dlg.set(true)" class="w-full h-11 mt-gutter-lg rounded-sm border font-label text-label-md"
          [class]="c.blocked ? 'border-success text-success' : 'border-error text-error'">{{ c.blocked ? 'Unblock customer' : 'Block customer' }}</button>
      }
    } @else {
      <p class="font-body text-body-sm text-light-on-surface-variant">Select a customer to see their orders.</p>
    }
  </section>
</div>

<app-confirm-dialog [(open)]="dlg" [title]="current()?.blocked ? 'Unblock customer?' : 'Block customer?'"
  [message]="current()?.blocked ? 'They will be able to sign in and order again.' : 'They will not be able to sign in. Old orders stay as they are. Guest checkout is not affected.'"
  [confirmLabel]="current()?.blocked ? 'Unblock' : 'Block'" [danger]="!current()?.blocked" (confirmed)="toggle()" />`,
})
export class AdminCustomers {
  api = inject(AdminInsightsApi);
  private auth = inject(AdminAuthService);
  rs = rs; fdate = fdate; statusClass = statusClass;

  q = signal(''); page = signal(1); sel = signal(0); dlg = signal(false); notice = signal('');
  current = this.api.detail;
  canManage = computed(() => this.auth.can('customers.manage'));
  subtitle = computed(() => {
    const c = this.api.counts();
    return c.total + ' customers' + (c.blocked ? ' \u00b7 ' + c.blocked + ' blocked' : '');
  });

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.api.detail.set(null);
    const qid = Number(inject(ActivatedRoute).snapshot.queryParamMap.get('id'));
    if (qid > 0) this.select(qid);
    this.reload();
  }

  reload() { return this.api.loadCustomers({ search: this.q(), page: this.page() }); }

  onSearch(v: string) {
    this.q.set(v); this.page.set(1);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.reload(), 300);
  }

  go(delta: number) {
    const p = this.page() + delta;
    if (p < 1 || p > this.api.lastPage()) return;
    this.page.set(p);
    this.reload();
  }

  select(id: number) {
    this.sel.set(id); this.notice.set(''); this.api.loadCustomer(id);
    if (typeof document !== 'undefined') setTimeout(() => document.getElementById('cust-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
  }

  async toggle() {
    const c = this.current();
    if (!c) return;
    const err = await this.api.setBlocked(c.id, !c.blocked);
    this.notice.set(err ?? '');
  }
}